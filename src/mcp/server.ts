import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { DatabaseConnection } from '../database/connection.js';
import { SchemaService } from '../services/schemaService.js';
import { KnowledgeService } from '../services/knowledgeService.js';
import { QueryService } from '../services/queryService.js';
import { DatabaseConfig } from '../types/index.js';
import dotenv from 'dotenv';

export class ChatDBMCPServer {
  private server: Server;
  private db: DatabaseConnection;
  private schemaService: SchemaService;
  private knowledgeService: KnowledgeService;
  private queryService: QueryService;

  constructor() {
    // Load environment variables
    dotenv.config();

    // Initialize database connection
    const dbConfig: DatabaseConfig = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || '',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_DATABASE || 'your_database'
    };

    this.db = new DatabaseConnection(dbConfig);
    this.schemaService = new SchemaService(this.db);
    this.knowledgeService = new KnowledgeService();
    this.queryService = new QueryService(this.db, this.schemaService);

    // Initialize MCP server
    this.server = new Server(
      {
        name: 'chatdb-mysql-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupTools();
  }

  private setupTools(): void {
    // Connect tool
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'connect',
            description: 'Connect to the MySQL database using credentials from .env',
            inputSchema: {
              type: 'object',
              properties: {},
              required: []
            }
          },
          {
            name: 'extract_schema',
            description: 'Extract and normalize database schema, handling user-specific table patterns',
            inputSchema: {
              type: 'object',
              properties: {},
              required: []
            }
          },
          {
            name: 'refresh_schema',
            description: 'Force refresh of schema.json and knowledge.json',
            inputSchema: {
              type: 'object',
              properties: {
                force: {
                  type: 'boolean',
                  description: 'Force refresh even if schema is recent'
                }
              },
              required: []
            }
          },
          {
            name: 'add_knowledge',
            description: 'Add user-provided annotations or use cases to the knowledge base',
            inputSchema: {
              type: 'object',
              properties: {
                target: {
                  type: 'string',
                  description: 'Target table or column name'
                },
                note: {
                  type: 'string',
                  description: 'Annotation or description'
                },
                type: {
                  type: 'string',
                  enum: ['table', 'column', 'relationship'],
                  description: 'Type of annotation'
                }
              },
              required: ['target', 'note', 'type']
            }
          },
          {
            name: 'add_use_case',
            description: 'Add a new use case to the knowledge base',
            inputSchema: {
              type: 'object',
              properties: {
                use_case: {
                  type: 'string',
                  description: 'Description of the use case'
                }
              },
              required: ['use_case']
            }
          },
          {
            name: 'run_query',
            description: 'Execute a SQL query with table name resolution for user-specific tables',
            inputSchema: {
              type: 'object',
              properties: {
                sql: {
                  type: 'string',
                  description: 'SQL query to execute (only SELECT queries allowed)'
                },
                user_id: {
                  type: 'string',
                  description: 'User ID for resolving user-specific table names'
                }
              },
              required: ['sql']
            }
          },
          {
            name: 'get_schema',
            description: 'Get the current database schema',
            inputSchema: {
              type: 'object',
              properties: {},
              required: []
            }
          },
          {
            name: 'get_knowledge',
            description: 'Get the current knowledge base',
            inputSchema: {
              type: 'object',
              properties: {},
              required: []
            }
          },
          // NEW: LLM-Enhanced Tools
          {
            name: 'get_schema_for_llm_analysis',
            description: 'Get detailed schema information formatted for LLM analysis and understanding',
            inputSchema: {
              type: 'object',
              properties: {},
              required: []
            }
          },
          {
            name: 'add_knowledge_with_llm_processing',
            description: 'Add knowledge with LLM processing - the Cursor agent should analyze the schema and user input to create meaningful annotations',
            inputSchema: {
              type: 'object',
              properties: {
                raw_user_input: {
                  type: 'string',
                  description: 'Raw user input that needs LLM processing and understanding'
                },
                context: {
                  type: 'string',
                  description: 'Additional context for the LLM to understand the user input'
                }
              },
              required: ['raw_user_input']
            }
          },
          {
            name: 'analyze_schema_with_llm',
            description: 'Get schema analysis that the Cursor agent can use to understand the database structure and suggest improvements',
            inputSchema: {
              type: 'object',
              properties: {
                analysis_type: {
                  type: 'string',
                  enum: ['business_logic', 'relationships', 'naming_conventions', 'optimization'],
                  description: 'Type of analysis to perform'
                }
              },
              required: []
            }
          },
          {
            name: 'process_natural_language_knowledge',
            description: 'Process natural language knowledge input from user and convert it to structured knowledge base entries',
            inputSchema: {
              type: 'object',
              properties: {
                natural_language_input: {
                  type: 'string',
                  description: 'Natural language description of business logic, table relationships, or use cases'
                },
                target_context: {
                  type: 'string',
                  description: 'Optional context about which tables/columns this knowledge relates to'
                }
              },
              required: ['natural_language_input']
            }
          }
        ] as Tool[]
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'connect':
            return await this.handleConnect();

          case 'extract_schema':
            return await this.handleExtractSchema();

          case 'refresh_schema':
            return await this.handleRefreshSchema(args.force || false);

          case 'add_knowledge':
            return await this.handleAddKnowledge(args);

          case 'add_use_case':
            return await this.handleAddUseCase(args);

          case 'run_query':
            return await this.handleRunQuery(args);

          case 'get_schema':
            return await this.handleGetSchema();

          case 'get_knowledge':
            return await this.handleGetKnowledge();

          // NEW: LLM-Enhanced Handlers
          case 'get_schema_for_llm_analysis':
            return await this.handleGetSchemaForLLMAnalysis();

          case 'add_knowledge_with_llm_processing':
            return await this.handleAddKnowledgeWithLLMProcessing(args);

          case 'analyze_schema_with_llm':
            return await this.handleAnalyzeSchemaWithLLM(args);

          case 'process_natural_language_knowledge':
            return await this.handleProcessNaturalLanguageKnowledge(args);

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        console.error(`Error in tool ${name}:`, error);
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
            }
          ]
        };
      }
    });
  }

  private async handleConnect() {
    await this.db.connect();
    const isConnected = await this.db.testConnection();
    
    if (isConnected) {
      return {
        content: [
          {
            type: 'text',
            text: '✅ Successfully connected to MySQL database'
          }
        ]
      };
    } else {
      throw new Error('Failed to connect to database');
    }
  }

  private async handleExtractSchema() {
    const schema = await this.schemaService.extractSchema();
    
    // Generate initial knowledge if it doesn't exist
    const existingKnowledge = await this.knowledgeService.loadKnowledge();
    if (!existingKnowledge) {
      await this.knowledgeService.generateInitialKnowledge(schema);
    }

    return {
      content: [
        {
          type: 'text',
          text: `✅ Schema extracted successfully!\n\nDatabase: ${schema.database}\nTables: ${schema.tables.length}\nLast Updated: ${schema.last_updated}\n\n💡 Tip: Use 'get_schema_for_llm_analysis' to get detailed schema information for LLM analysis.`
        }
      ]
    };
  }

  private async handleRefreshSchema(force: boolean) {
    const schema = await this.schemaService.getOrExtractSchema(force);
    const knowledge = await this.knowledgeService.generateInitialKnowledge(schema);

    return {
      content: [
        {
          type: 'text',
          text: `✅ Schema and knowledge refreshed successfully!\n\nSchema: ${schema.tables.length} tables\nKnowledge: ${knowledge.annotations.length} annotations, ${knowledge.use_cases.length} use cases\n\n💡 Tip: Use 'analyze_schema_with_llm' to get LLM-powered insights about the schema.`
        }
      ]
    };
  }

  private async handleAddKnowledge(args: any) {
    const knowledge = await this.knowledgeService.addAnnotation({
      target: args.target,
      note: args.note,
      type: args.type
    });

    return {
      content: [
        {
          type: 'text',
          text: `✅ Knowledge added successfully!\n\nTarget: ${args.target}\nType: ${args.type}\nNote: ${args.note}`
        }
      ]
    };
  }

  private async handleAddUseCase(args: any) {
    const knowledge = await this.knowledgeService.addUseCase({
      use_case: args.use_case
    });

    return {
      content: [
        {
          type: 'text',
          text: `✅ Use case added successfully!\n\nUse Case: ${args.use_case}`
        }
      ]
    };
  }

  private async handleRunQuery(args: any) {
    // Validate query first
    const validation = await this.queryService.validateQuery(args.sql);
    if (!validation.valid) {
      throw new Error(`Query validation failed: ${validation.error}`);
    }

    const result = await this.queryService.runQuery({
      sql: args.sql,
      user_id: args.user_id
    });

    return {
      content: [
        {
          type: 'text',
          text: `✅ Query executed successfully!\n\nSQL: ${result.sql}\nSummary: ${result.summary}\nRows: ${result.rows.length}\nExecution Time: ${result.execution_time}ms\n\nResults:\n${JSON.stringify(result.rows, null, 2)}`
        }
      ]
    };
  }

  private async handleGetSchema() {
    const schema = await this.schemaService.loadSchema();
    
    if (!schema) {
      throw new Error('Schema not found. Please extract schema first.');
    }

    return {
      content: [
        {
          type: 'text',
          text: `📋 Current Schema:\n\n${JSON.stringify(schema, null, 2)}`
        }
      ]
    };
  }

  private async handleGetKnowledge() {
    const knowledge = await this.knowledgeService.loadKnowledge();
    
    if (!knowledge) {
      throw new Error('Knowledge base not found. Please extract schema first.');
    }

    return {
      content: [
        {
          type: 'text',
          text: `📚 Current Knowledge Base:\n\n${JSON.stringify(knowledge, null, 2)}`
        }
      ]
    };
  }

  // NEW: LLM-Enhanced Handlers

  private async handleGetSchemaForLLMAnalysis() {
    const schema = await this.schemaService.loadSchema();
    
    if (!schema) {
      throw new Error('Schema not found. Please extract schema first.');
    }

    const analysis = await this.knowledgeService.getSchemaForLLMAnalysis(schema);

    return {
      content: [
        {
          type: 'text',
          text: `🔍 Schema Analysis for LLM Processing:\n\n${analysis}\n\n💡 The Cursor agent can now analyze this schema to:\n- Understand table relationships\n- Identify business logic patterns\n- Suggest meaningful annotations\n- Generate use cases\n- Optimize query patterns`
        }
      ]
    };
  }

  private async handleAddKnowledgeWithLLMProcessing(args: any) {
    // This tool provides the schema context to the Cursor agent
    // The agent should then use its LLM capabilities to process the raw input
    const schema = await this.schemaService.loadSchema();
    
    if (!schema) {
      throw new Error('Schema not found. Please extract schema first.');
    }

    const schemaAnalysis = await this.knowledgeService.getSchemaForLLMAnalysis(schema);

    return {
      content: [
        {
          type: 'text',
          text: `🧠 LLM Knowledge Processing Context:\n\n📝 Raw User Input: "${args.raw_user_input}"\n\n📋 Schema Context:\n${schemaAnalysis}\n\n💡 The Cursor agent should now:\n1. Analyze the schema structure\n2. Understand the user's intent\n3. Create meaningful annotations\n4. Use 'add_knowledge' with processed results\n\n🎯 Suggested approach: Use the schema context to understand table relationships and create business-relevant annotations.`
        }
      ]
    };
  }

  private async handleAnalyzeSchemaWithLLM(args: any) {
    const schema = await this.schemaService.loadSchema();
    
    if (!schema) {
      throw new Error('Schema not found. Please extract schema first.');
    }

    const analysisType = args.analysis_type || 'business_logic';
    const schemaAnalysis = await this.knowledgeService.getSchemaForLLMAnalysis(schema);

    let analysisPrompt = '';
    switch (analysisType) {
      case 'business_logic':
        analysisPrompt = 'Analyze the business logic and data flow patterns in this schema.';
        break;
      case 'relationships':
        analysisPrompt = 'Identify potential relationships between tables and suggest foreign key patterns.';
        break;
      case 'naming_conventions':
        analysisPrompt = 'Review naming conventions and suggest improvements for clarity.';
        break;
      case 'optimization':
        analysisPrompt = 'Suggest query optimization opportunities and indexing strategies.';
        break;
    }

    return {
      content: [
        {
          type: 'text',
          text: `🔍 LLM Schema Analysis Request:\n\n📊 Analysis Type: ${analysisType}\n🎯 Analysis Goal: ${analysisPrompt}\n\n📋 Schema Data:\n${schemaAnalysis}\n\n💡 The Cursor agent should now:\n1. Analyze the schema based on the requested analysis type\n2. Provide insights and recommendations\n3. Suggest knowledge base improvements\n4. Identify potential optimizations\n\n🎯 Expected Output: Detailed analysis with actionable recommendations.`
        }
      ]
    };
  }

  private async handleProcessNaturalLanguageKnowledge(args: any) {
    const schema = await this.schemaService.loadSchema();
    
    if (!schema) {
      throw new Error('Schema not found. Please extract schema first.');
    }

    const schemaAnalysis = await this.knowledgeService.getSchemaForLLMAnalysis(schema);

    return {
      content: [
        {
          type: 'text',
          text: `🧠 Natural Language Knowledge Processing:\n\n📝 User Input: "${args.natural_language_input}"\n\n🎯 Target Context: ${args.target_context || 'General database understanding'}\n\n📋 Schema Context:\n${schemaAnalysis}\n\n💡 The Cursor agent should now:\n1. Parse the natural language input\n2. Match it to relevant schema elements\n3. Create structured knowledge entries\n4. Use 'add_knowledge' and 'add_use_case' with processed results\n\n🎯 Expected Output: Structured annotations and use cases based on the natural language input.`
        }
      ]
    };
  }

  async run(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.log('🚀 ChatDB MySQL MCP Server started');
  }
}
