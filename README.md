# ChatDB MySQL MCP Tool

A Model Context Protocol (MCP) tool for natural language querying of MySQL databases, specifically designed for development, QA, and tech ops teams to debug issues faster.

## 🎯 Overview

This MCP tool enables **developers, QA engineers, and tech ops teams** to query MySQL databases using natural language through LLM integration for faster debugging and issue resolution. It provides:

- **Schema Extraction**: Automatically normalizes tables with `<userid>` suffixes
- **Knowledge Management**: Maintains business context and annotations
- **Natural Language Querying**: Translates natural language to SQL and executes queries
- **User-Specific Table Resolution**: Maps abstract table names to concrete user-specific tables
- **Debugging Efficiency**: Faster identification and resolution of database-related issues

📋 **For detailed requirements and specifications, see [docs/PRD.md](docs/PRD.md)**

## 🚀 Features

### Core Functionality
- **Database Connection**: Secure MySQL connection using environment variables
- **Schema Normalization**: Handles tables like `wa_sent_details_101` → `wa_sent_details`
- **Auto-refresh**: Schema and knowledge refresh every 30 days
- **Query Validation**: Security checks for SQL injection prevention
- **Natural Language Explanations**: Provides context for query results

### 🤖 LLM-Enhanced Intelligence
- **Cursor Agent Integration**: Leverages Cursor's built-in LLM for schema understanding
- **Intelligent Knowledge Processing**: LLM analyzes schema and user input for meaningful annotations
- **Natural Language Understanding**: Processes user knowledge in natural language
- **Schema Analysis**: LLM-powered insights for optimization and relationships
- **No External Dependencies**: Uses Cursor agent's LLM capabilities through MCP

### MCP Actions
| Action | Description |
|--------|-------------|
| `connect` | Connect to MySQL database |
| `extract_schema` | Extract and normalize database schema |
| `refresh_schema` | Force refresh schema and knowledge |
| `add_knowledge` | Add table/column annotations |
| `add_use_case` | Add business use cases |
| `run_query` | Execute SQL with table resolution |
| `get_schema` | Retrieve current schema |
| `get_knowledge` | Retrieve knowledge base |

### 🤖 LLM-Enhanced Actions
| Action | Description |
|--------|-------------|
| `get_schema_for_llm_analysis` | Get detailed schema for LLM analysis |
| `add_knowledge_with_llm_processing` | Process user input through LLM understanding |
| `analyze_schema_with_llm` | Get LLM-powered schema insights |
| `process_natural_language_knowledge` | Convert natural language to structured knowledge |

## 📋 Prerequisites

- Node.js 18+ 
- MySQL 8.0+
- Access to MySQL database
- Development, QA, or tech ops role in the platform

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chatDB
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` with your database credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=your_username
   DB_PASSWORD=your_password
   DB_DATABASE=your_database
   ```

4. **Configure restrictions** (Optional)
   ```bash
   cp knowledge-base/restrictions.example.json knowledge-base/restrictions.json
   # Edit restrictions.json with your security policies
   ```

5. **Build the project**
   ```bash
   pnpm build
   ```

## 🚀 Usage

### Running the MCP Server

```bash
# Development mode
pnpm dev

# Production mode
pnpm start
```

### Integration with Cursor/LLM

The MCP server communicates via stdio and can be integrated with any MCP-compatible client.

#### LLM-Enhanced Usage Workflow

1. **Get Schema for Analysis**
   ```bash
   # Use get_schema_for_llm_analysis to understand database structure
   ```

2. **Process Natural Language Knowledge**
   ```bash
   # Use process_natural_language_knowledge for business logic input
   ```

3. **LLM-Powered Schema Analysis**
   ```bash
   # Use analyze_schema_with_llm for optimization insights
   ```

4. **Enhanced Knowledge Building**
   ```bash
   # Use add_knowledge_with_llm_processing for intelligent annotations
   ```

See [examples/usage.md](examples/usage.md) for detailed usage examples and [docs/llm-integration.md](docs/llm-integration.md) for LLM integration details.

## 📊 Data Formats

### Schema Format (`schema.json`)
```json
{
  "database": "your_database",
  "last_updated": "2025-08-22T12:00:00Z",
  "tables": [
    {
      "name": "wa_sent_details",
      "pattern": "wa_sent_details_<userid>",
      "columns": [
        { "name": "id", "type": "BIGINT", "primary_key": true },
        { "name": "campaign_id", "type": "BIGINT" },
        { "name": "status", "type": "ENUM('sent','delivered','failed')" }
      ]
    }
  ]
}
```

### Knowledge Format (`knowledge.json`)
```json
{
  "database": "your_database",
  "last_updated": "2025-08-22T12:00:00Z",
  "annotations": [
    {
      "target": "wa_sent_details",
      "note": "Tracks WhatsApp message delivery details",
      "type": "table"
    }
  ],
  "use_cases": [
    "Report delivery success rate by channel"
  ]
}
```

## 🔧 Configuration

### Environment Variables
- `DB_HOST`: MySQL host (default: localhost)
- `DB_PORT`: MySQL port (default: 3306)
- `DB_USER`: MySQL username
- `DB_PASSWORD`: MySQL password
- `DB_DATABASE`: Database name (default: your_database)

### Auto-refresh Settings
- Schema refresh: Every 30 days
- Knowledge refresh: Every 30 days
- Force refresh: Available via `refresh_schema` action

### Security Restrictions (`knowledge-base/restrictions.json`)
- **Query Restrictions**: Forbidden keywords, patterns, and functions
- **Table Restrictions**: Blocked tables and sensitive columns
- **Rate Limiting**: Query and operation frequency limits
- **Data Privacy**: Sensitive data masking and exposure limits
- **Compliance**: GDPR, HIPAA, SOX compliance settings
- **Emergency Controls**: Emergency shutdown and violation handling

## 🔒 Security

- **Query Validation**: Only SELECT queries allowed
- **SQL Injection Prevention**: Parameterized queries
- **Dangerous Keywords Blocked**: DROP, DELETE, INSERT, UPDATE, etc.
- **User Isolation**: User-specific table resolution
- **Restrictions Configuration**: Comprehensive security policies via `restrictions.json`
- **Rate Limiting**: Configurable limits on queries and operations
- **Data Privacy**: Automatic masking of sensitive data patterns
- **Compliance**: GDPR, HIPAA, SOX compliance configurations

## 📁 Project Structure

```
chatDB/
├── src/
│   ├── database/
│   │   └── connection.ts          # MySQL connection manager
│   ├── services/
│   │   ├── schemaService.ts       # Schema extraction & normalization
│   │   ├── knowledgeService.ts    # Knowledge base management (LLM-enhanced)
│   │   └── queryService.ts        # Query execution & validation
│   ├── mcp/
│   │   └── server.ts              # MCP server implementation (LLM tools)
│   ├── types/
│   │   └── index.ts               # TypeScript type definitions
│   └── index.ts                   # Main entry point
├── knowledge-base/
│   ├── restrictions.json          # Security and operational restrictions
│   ├── restrictions.example.json  # Template for customization
│   ├── schema.json               # Generated database schema (auto-created)
│   ├── knowledge.json            # Generated knowledge base (auto-created)
│   └── README.md                 # Knowledge base documentation
├── docs/
│   ├── PRD.md                    # Product Requirements Document
│   └── llm-integration.md         # LLM integration documentation
├── examples/
│   └── usage.md                   # Usage examples
├── scripts/
│   └── deploy.sh                  # Deployment script
├── package.json
├── tsconfig.json
├── env.example
├── mcp-config.json                # MCP configuration
└── README.md
```

## 🧪 Testing

```bash
# Run tests
pnpm test

# Run specific test
pnpm test -- --testNamePattern="schema"
```

## 🔄 Development

### Adding New Features
1. Add types in `src/types/index.ts`
2. Implement service logic in `src/services/`
3. Add MCP action in `src/mcp/server.ts`
4. Update tests and documentation

### Building
```bash
# Development build
pnpm build

# Watch mode
pnpm build --watch
```

## 📝 Examples

### Natural Language Queries for Debugging
- "Show me delivery success rates for WhatsApp campaigns"
- "Compare email vs SMS performance for merchant 12345"
- "Find failed deliveries in the last 30 days"
- "Check for any database connection issues in the last hour"
- "Show me the most recent error logs from the campaign system"
- "Find campaigns with unusually high failure rates"

### SQL Translation
```sql
-- Abstract query (LLM generates)
SELECT status, COUNT(*) FROM wa_sent_details 
WHERE sent_at > DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY status;

-- Resolved query (MCP executes)
SELECT status, COUNT(*) FROM wa_sent_details_12345 
WHERE sent_at > DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY status;
```

### 🤖 LLM-Enhanced Knowledge Building

#### Adding Business Logic Knowledge
```
User: "The wa_sent_details table tracks WhatsApp message delivery status"

Cursor Agent: [Analyzes schema context and creates structured annotations]
- Table annotation: "Tracks WhatsApp message delivery status with campaign relationships"
- Column annotation: "Message delivery status: sent, delivered, or failed"
```

#### Schema Analysis with LLM
```
User: "Analyze our database schema for optimization opportunities"

Cursor Agent: [Uses analyze_schema_with_llm tool]
- Identifies missing indexes on frequently queried columns
- Suggests query optimization strategies
- Recommends table partitioning for large datasets
```

#### Natural Language Knowledge Processing
```
User: "Campaigns have multiple delivery channels - WhatsApp, Email, and SMS. Each tracks delivery status separately."

Cursor Agent: [Processes through LLM and creates structured knowledge]
- Table relationships: Campaign → Multiple delivery channels
- Use case: "Compare performance across delivery channels"
- Business logic: "Each channel has independent delivery tracking"
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
- Create an issue in the repository
- Check the documentation
- Review the PRD for requirements

---

**Built for Development & Operations Platform** 🚀
