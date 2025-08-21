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

## Integration with Cursor/LLM

1. Configure MCP in your client
2. Use the `mcp-config.json` file as reference
3. The tool will be available as `chatdb-mysql` server
4. All actions are available through the MCP protocol
