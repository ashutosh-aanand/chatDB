import { DatabaseConnection } from '../database/connection.js';
import { SchemaService } from './schemaService.js';
import { QueryResult, RunQueryRequest } from '../types/index.js';

export class QueryService {
  private db: DatabaseConnection;
  private schemaService: SchemaService;

  constructor(db: DatabaseConnection, schemaService: SchemaService) {
    this.db = db;
    this.schemaService = schemaService;
  }

  async runQuery(request: RunQueryRequest): Promise<QueryResult> {
    const startTime = Date.now();
    
    try {
      // Load schema to resolve table names
      const schema = await this.schemaService.loadSchema();
      if (!schema) {
        throw new Error('Schema not available. Please extract schema first.');
      }

      // Resolve abstract table names to concrete table names
      let resolvedSql = request.sql;
      
      if (request.user_id) {
        resolvedSql = this.resolveTableNamesInSql(request.sql, request.user_id, schema);
      }

      console.log(`🔍 Executing query: ${resolvedSql}`);

      // Execute the query
      const rows = await this.db.query(resolvedSql);
      const executionTime = Date.now() - startTime;

      // Generate natural language summary
      const summary = this.generateSummary(rows, resolvedSql, executionTime);

      const result: QueryResult = {
        sql: resolvedSql,
        rows,
        summary,
        execution_time: executionTime
      };

      console.log(`✅ Query executed successfully: ${rows.length} rows returned`);
      return result;

    } catch (error) {
      console.error('❌ Query execution failed:', error);
      throw error;
    }
  }

  private resolveTableNamesInSql(sql: string, userId: string, schema: any): string {
    let resolvedSql = sql;

    // Find all table names in the schema
    for (const table of schema.tables) {
      if (table.user_specific) {
        const abstractName = table.name;
        const concreteName = `${abstractName}_${userId}`;
        
        // Replace table names in SQL (case-insensitive)
        const regex = new RegExp(`\\b${abstractName}\\b`, 'gi');
        resolvedSql = resolvedSql.replace(regex, concreteName);
      }
    }

    return resolvedSql;
  }

  private generateSummary(rows: any[], sql: string, executionTime: number): string {
    const rowCount = rows.length;
    
    if (rowCount === 0) {
      return `The query returned no results. Execution time: ${executionTime}ms`;
    }

    if (rowCount === 1) {
      return `The query returned 1 row. Execution time: ${executionTime}ms`;
    }

    // Try to identify the type of query and provide relevant summary
    const lowerSql = sql.toLowerCase();
    
    if (lowerSql.includes('count')) {
      return `The query returned a count of ${rowCount} records. Execution time: ${executionTime}ms`;
    }
    
    if (lowerSql.includes('sum') || lowerSql.includes('avg') || lowerSql.includes('max') || lowerSql.includes('min')) {
      return `The query returned ${rowCount} aggregated results. Execution time: ${executionTime}ms`;
    }
    
    if (lowerSql.includes('select') && !lowerSql.includes('count') && !lowerSql.includes('sum')) {
      return `The query returned ${rowCount} rows of data. Execution time: ${executionTime}ms`;
    }

    return `The query returned ${rowCount} results. Execution time: ${executionTime}ms`;
  }

  async validateQuery(sql: string): Promise<{ valid: boolean; error?: string }> {
    try {
      // Basic SQL validation - check for common issues
      const lowerSql = sql.toLowerCase().trim();
      
      // Check if it starts with SELECT
      if (!lowerSql.startsWith('select')) {
        return { valid: false, error: 'Only SELECT queries are allowed for security reasons' };
      }

      // Check for potentially dangerous keywords
      const dangerousKeywords = ['drop', 'delete', 'insert', 'update', 'create', 'alter', 'truncate'];
      for (const keyword of dangerousKeywords) {
        if (lowerSql.includes(keyword)) {
          return { valid: false, error: `Query contains forbidden keyword: ${keyword}` };
        }
      }

      // Check for semicolon injection attempts
      if (lowerSql.includes(';') && !lowerSql.endsWith(';')) {
        return { valid: false, error: 'Multiple SQL statements are not allowed' };
      }

      return { valid: true };
    } catch (error) {
      return { valid: false, error: 'Query validation failed' };
    }
  }

  async getTablePreview(tableName: string, userId?: string): Promise<QueryResult> {
    const resolvedTableName = userId ? 
      this.schemaService.resolveTableName(tableName, userId) : 
      tableName;

    const sql = `SELECT * FROM ${resolvedTableName} LIMIT 5`;
    
    return await this.runQuery({
      sql,
      user_id: userId
    });
  }
}
