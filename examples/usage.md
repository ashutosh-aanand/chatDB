# ChatDB MySQL MCP Tool - Usage Examples for Development & Debugging

## Setup

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Configure environment**
   ```bash
   cp env.example .env
   # Edit .env with your database credentials
   ```

3. **Build the project**
   ```bash
   pnpm build
   ```

## Running the MCP Server

### Development Mode
```bash
pnpm dev
```

### Production Mode
```bash
pnpm start
```

### CLI Testing
```bash
pnpm cli
```

## MCP Actions Examples

### 1. Connect to Database
```json
{
  "name": "connect",
  "arguments": {}
}
```

### 2. Extract Schema
```json
{
  "name": "extract_schema",
  "arguments": {}
}
```

### 3. Add Knowledge Annotation
```json
{
  "name": "add_knowledge",
  "arguments": {
    "target": "wa_sent_details",
    "note": "Tracks WhatsApp message delivery details for campaigns - useful for debugging delivery issues",
    "type": "table"
  }
}
```

### 4. Add Use Case
```json
{
  "name": "add_use_case",
  "arguments": {
    "use_case": "Debug campaign performance issues by delivery channel"
  }
}
```

### 5. Run Query (Abstract Table Names)
```json
{
  "name": "run_query",
  "arguments": {
    "sql": "SELECT status, COUNT(*) FROM wa_sent_details GROUP BY status",
    "user_id": "12345"
  }
}
```

### 6. Get Current Schema
```json
{
  "name": "get_schema",
  "arguments": {}
}
```

### 7. Get Knowledge Base
```json
{
  "name": "get_knowledge",
  "arguments": {}
}
```

### 8. Force Refresh Schema
```json
{
  "name": "refresh_schema",
  "arguments": {
    "force": true
  }
}
```

## LLM-Enhanced Actions Examples

### 9. Get Schema for LLM Analysis
```json
{
  "name": "get_schema_for_llm_analysis",
  "arguments": {}
}
```

### 10. Add Knowledge with LLM Processing
```json
{
  "name": "add_knowledge_with_llm_processing",
  "arguments": {
    "raw_user_input": "The wa_sent_details table tracks WhatsApp message delivery status",
    "context": "Developer is explaining business logic for debugging purposes"
  }
}
```

### 11. Analyze Schema with LLM
```json
{
  "name": "analyze_schema_with_llm",
  "arguments": {
    "analysis_type": "business_logic"
  }
}
```

### 12. Process Natural Language Knowledge
```json
{
  "name": "process_natural_language_knowledge",
  "arguments": {
    "natural_language_input": "Campaigns have multiple delivery channels - WhatsApp, Email, and SMS. Each tracks delivery status separately.",
    "target_context": "Campaign delivery system understanding"
  }
}
```

## Natural Language Query Flow for Debugging

1. **Developer asks**: "Show me delivery success rates for WhatsApp campaigns for merchant 12345"

2. **LLM generates SQL**:
   ```sql
   SELECT status, COUNT(*) as count 
   FROM wa_sent_details 
   WHERE campaign_id IS NOT NULL 
   GROUP BY status
   ```

3. **MCP resolves table names**:
   ```sql
   SELECT status, COUNT(*) as count 
   FROM wa_sent_details_12345 
   WHERE campaign_id IS NOT NULL 
   GROUP BY status
   ```

4. **MCP executes and returns**:
   ```json
   {
     "sql": "SELECT status, COUNT(*) as count FROM wa_sent_details_12345 WHERE campaign_id IS NOT NULL GROUP BY status",
     "rows": [
       {"status": "sent", "count": 150},
       {"status": "delivered", "count": 142},
       {"status": "failed", "count": 8}
     ],
     "summary": "The query returned 3 aggregated results. Execution time: 45ms"
   }
   ```

## Schema Normalization Examples

### Input Tables (from database)
- `wa_sent_details_101`
- `wa_sent_details_102`
- `wa_sent_details_103`
- `email_sent_details_101`
- `email_sent_details_102`

### Normalized Schema
```json
{
  "tables": [
    {
      "name": "wa_sent_details",
      "pattern": "wa_sent_details_<userid>",
      "user_specific": true,
      "columns": [...]
    },
    {
      "name": "email_sent_details", 
      "pattern": "email_sent_details_<userid>",
      "user_specific": true,
      "columns": [...]
    }
  ]
}
```

## Security Features

- **Query Validation**: Only SELECT queries allowed
- **SQL Injection Prevention**: Parameterized queries
- **Dangerous Keywords Blocked**: DROP, DELETE, INSERT, UPDATE, etc.
- **User Isolation**: User-specific table resolution

### Restrictions Configuration
The tool uses `knowledge-base/restrictions.json` for comprehensive security:

- **Query Restrictions**: Forbidden keywords, patterns, and functions
- **Table Restrictions**: Blocked tables and sensitive columns
- **Rate Limiting**: Query and operation frequency limits
- **Data Privacy**: Sensitive data masking and exposure limits
- **Compliance**: GDPR, HIPAA, SOX compliance settings
- **Emergency Controls**: Emergency shutdown and violation handling

### Security Examples
```json
// Blocked operations
"forbidden_keywords": ["DROP", "DELETE", "INSERT", "UPDATE", "CREATE", "ALTER"]
"forbidden_tables": ["information_schema", "mysql", "performance_schema"]
"max_queries_per_minute": 60
"max_data_exposure": 1000
```

## Error Handling

The MCP tool provides detailed error messages for:
- Database connection failures
- Schema extraction errors
- Query validation failures
- Table resolution errors
- Knowledge base issues

## Debugging Scenarios

### Common Debugging Queries

#### 1. Performance Issues
- "Show me slow queries from the last hour"
- "Find campaigns with unusually high failure rates"
- "Check database connection pool usage"

#### 2. Error Investigation
- "Show me the most recent error logs from the campaign system"
- "Find failed deliveries in the last 30 days"
- "Check for any database connection issues"

#### 3. Data Validation
- "Verify campaign data integrity for merchant 12345"
- "Check for duplicate entries in the delivery table"
- "Find campaigns with missing required fields"

#### 4. System Health
- "Show me active database connections"
- "Check table sizes and growth patterns"
- "Monitor query performance metrics"

## LLM-Enhanced Workflow

### Step-by-Step LLM Integration Process

1. **Initial Schema Understanding**
   ```json
   {
     "name": "get_schema_for_llm_analysis",
     "arguments": {}
   }
   ```

2. **Natural Language Knowledge Processing**
   ```json
   {
     "name": "process_natural_language_knowledge",
     "arguments": {
       "natural_language_input": "Explain the business logic of our campaign system",
       "target_context": "Campaign management and delivery tracking"
     }
   }
   ```

3. **LLM-Powered Schema Analysis**
   ```json
   {
     "name": "analyze_schema_with_llm",
     "arguments": {
       "analysis_type": "business_logic"
     }
   }
   ```

4. **Enhanced Knowledge Building**
   ```json
   {
     "name": "add_knowledge_with_llm_processing",
     "arguments": {
       "raw_user_input": "The delivery_status field indicates whether a message was sent, delivered, or failed",
       "context": "Column annotation for debugging delivery issues"
     }
   }
   ```

### LLM Analysis Types Available
- **`business_logic`**: Analyze business logic and data flow patterns
- **`relationships`**: Identify table relationships and foreign key patterns
- **`naming_conventions`**: Review naming conventions and suggest improvements
- **`optimization`**: Suggest query optimization and indexing strategies

## Integration with Cursor/LLM

1. **Configure MCP in your client**
   - Use the `mcp-config.json` file as reference
   - The tool will be available as `chatdb-mysql` server

2. **LLM-Enhanced Features**
   - All core actions are available through the MCP protocol
   - LLM tools provide intelligent schema understanding
   - Natural language knowledge processing
   - Automated business logic analysis

3. **Recommended Workflow**
   - Start with `get_schema_for_llm_analysis` for comprehensive understanding
   - Use `process_natural_language_knowledge` for business logic input
   - Leverage `analyze_schema_with_llm` for optimization insights
   - Build knowledge base with `add_knowledge_with_llm_processing`
