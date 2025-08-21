import { Knowledge, Annotation, AddKnowledgeRequest, AddUseCaseRequest } from '../types/index.js';
import fs from 'fs/promises';
import path from 'path';

export class KnowledgeService {
  private knowledgePath: string;

  constructor() {
    this.knowledgePath = path.join(process.cwd(), 'knowledge-base', 'knowledge.json');
  }

  async loadKnowledge(): Promise<Knowledge | null> {
    try {
      const data = await fs.readFile(this.knowledgePath, 'utf-8');
      return JSON.parse(data) as Knowledge;
    } catch (error) {
      return null;
    }
  }

  async saveKnowledge(knowledge: Knowledge): Promise<void> {
    await fs.writeFile(this.knowledgePath, JSON.stringify(knowledge, null, 2));
  }

  async initializeKnowledge(databaseName: string): Promise<Knowledge> {
    const knowledge: Knowledge = {
      database: databaseName,
      last_updated: new Date().toISOString(),
      annotations: [],
      use_cases: []
    };

    await this.saveKnowledge(knowledge);
    return knowledge;
  }

  async getOrInitializeKnowledge(databaseName: string): Promise<Knowledge> {
    const existing = await this.loadKnowledge();
    if (existing) {
      return existing;
    }

    return await this.initializeKnowledge(databaseName);
  }

  /**
   * Process user-provided knowledge through LLM understanding
   * This method is called by the MCP server when the Cursor agent
   * wants to add knowledge with LLM processing
   */
  async addAnnotationWithLLMProcessing(request: AddKnowledgeRequest): Promise<Knowledge> {
    const knowledge = await this.getOrInitializeKnowledge('your_database');
    
    // The LLM processing happens in the MCP server before calling this method
    // The request already contains the processed/understood annotation
    const annotation: Annotation = {
      target: request.target,
      note: request.note,
      type: request.type
    };

    // Check if annotation already exists for this target
    const existingIndex = knowledge.annotations.findIndex(
      a => a.target === request.target && a.type === request.type
    );

    if (existingIndex >= 0) {
      // Update existing annotation
      knowledge.annotations[existingIndex] = annotation;
    } else {
      // Add new annotation
      knowledge.annotations.push(annotation);
    }

    knowledge.last_updated = new Date().toISOString();
    await this.saveKnowledge(knowledge);

    console.log(`📝 Added LLM-processed annotation for ${request.target}`);
    return knowledge;
  }

  /**
   * Legacy method for direct knowledge addition (without LLM processing)
   */
  async addAnnotation(request: AddKnowledgeRequest): Promise<Knowledge> {
    return this.addAnnotationWithLLMProcessing(request);
  }

  async addUseCase(request: AddUseCaseRequest): Promise<Knowledge> {
    const knowledge = await this.getOrInitializeKnowledge('your_database');
    
    if (!knowledge.use_cases.includes(request.use_case)) {
      knowledge.use_cases.push(request.use_case);
      knowledge.last_updated = new Date().toISOString();
      await this.saveKnowledge(knowledge);
    }

    console.log(`📝 Added use case: ${request.use_case}`);
    return knowledge;
  }

  async shouldRefreshKnowledge(): Promise<boolean> {
    try {
      const knowledge = await this.loadKnowledge();
      if (!knowledge) return true;

      const lastUpdated = new Date(knowledge.last_updated);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      return lastUpdated < thirtyDaysAgo;
    } catch (error) {
      return true;
    }
  }

  async getKnowledgeForContext(): Promise<string> {
    const knowledge = await this.loadKnowledge();
    if (!knowledge) {
      return 'No knowledge base available.';
    }

    let context = `Database: ${knowledge.database}\n\n`;
    
    if (knowledge.annotations.length > 0) {
      context += 'Table/Column Annotations:\n';
      for (const annotation of knowledge.annotations) {
        context += `- ${annotation.target} (${annotation.type}): ${annotation.note}\n`;
      }
      context += '\n';
    }

    if (knowledge.use_cases.length > 0) {
      context += 'Common Use Cases:\n';
      for (const useCase of knowledge.use_cases) {
        context += `- ${useCase}\n`;
      }
    }

    return context;
  }

  /**
   * Generate initial knowledge base from schema
   * This provides a starting point for LLM-enhanced understanding
   */
  async generateInitialKnowledge(schema: any): Promise<Knowledge> {
    const knowledge: Knowledge = {
      database: schema.database,
      last_updated: new Date().toISOString(),
      annotations: [],
      use_cases: []
    };

    // Generate basic structural annotations for tables
    for (const table of schema.tables) {
      const tableName = table.name;
      
      // Add basic table annotation
      knowledge.annotations.push({
        target: tableName,
        note: `Table containing ${tableName.replace(/_/g, ' ')} data`,
        type: 'table'
      });

      // Add annotations for key columns
      for (const column of table.columns) {
        if (column.primary_key) {
          knowledge.annotations.push({
            target: `${tableName}.${column.name}`,
            note: 'Primary key identifier',
            type: 'column'
          });
        }

        // Add common column annotations based on naming patterns
        if (column.name.includes('created_at') || column.name.includes('updated_at')) {
          knowledge.annotations.push({
            target: `${tableName}.${column.name}`,
            note: 'Timestamp for record creation/update',
            type: 'column'
          });
        }

        if (column.name.includes('status')) {
          knowledge.annotations.push({
            target: `${tableName}.${column.name}`,
            note: 'Current status of the record',
            type: 'column'
          });
        }
      }
    }

    // Add common use cases
    knowledge.use_cases = [
      'Report delivery success rate by channel',
      'Compare performance across SMS, Email, WhatsApp',
      'Find failed deliveries for a merchant',
      'Analyze campaign performance over time',
      'Identify high-performing customer segments'
    ];

    await this.saveKnowledge(knowledge);
    return knowledge;
  }

  /**
   * Legacy method name for backward compatibility
   */
  async generateDefaultKnowledge(schema: any): Promise<Knowledge> {
    return this.generateInitialKnowledge(schema);
  }

  /**
   * Get schema information for LLM processing
   * This provides the raw schema data that the Cursor agent can analyze
   */
  async getSchemaForLLMAnalysis(schema: any): Promise<string> {
    let analysis = `Database Schema Analysis for LLM:\n\n`;
    analysis += `Database: ${schema.database}\n`;
    analysis += `Total Tables: ${schema.tables.length}\n\n`;

    for (const table of schema.tables) {
      analysis += `Table: ${table.name}\n`;
      analysis += `Pattern: ${table.pattern}\n`;
      analysis += `User Specific: ${table.user_specific}\n`;
      analysis += `Columns:\n`;
      
      for (const column of table.columns) {
        analysis += `  - ${column.name} (${column.type})`;
        if (column.primary_key) analysis += ` [PRIMARY KEY]`;
        if (column.nullable) analysis += ` [NULLABLE]`;
        if (column.default_value) analysis += ` [DEFAULT: ${column.default_value}]`;
        analysis += `\n`;
      }
      analysis += `\n`;
    }

    return analysis;
  }
}
