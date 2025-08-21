import { DatabaseConnection } from '../database/connection.js';
import { Schema, Table, Column } from '../types/index.js';
import fs from 'fs/promises';
import path from 'path';

export class SchemaService {
  private db: DatabaseConnection;
  private schemaPath: string;

  constructor(db: DatabaseConnection) {
    this.db = db;
    this.schemaPath = path.join(process.cwd(), 'knowledge-base', 'schema.json');
  }

  async extractSchema(): Promise<Schema> {
    console.log('🔍 Extracting database schema...');

    // Get all tables from information_schema
    const tablesQuery = `
      SELECT 
        TABLE_NAME,
        TABLE_COMMENT
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ?
      ORDER BY TABLE_NAME
    `;

    const tables = await this.db.query(tablesQuery, [this.db.getConnection()?.config.database || 'your_database']);

    const normalizedTables: Table[] = [];
    const tableGroups = new Map<string, string[]>();

    // Group tables by their base name (removing userid suffix)
    for (const table of tables) {
      const tableName = table.TABLE_NAME;
      const baseName = this.extractBaseTableName(tableName);
      
      if (!tableGroups.has(baseName)) {
        tableGroups.set(baseName, []);
      }
      tableGroups.get(baseName)!.push(tableName);
    }

    // Process each table group
    for (const [baseName, tableNames] of tableGroups) {
      if (tableNames.length === 1 && !this.hasUserIdSuffix(tableNames[0])) {
        // Single table without userid suffix
        const columns = await this.getTableColumns(tableNames[0]);
        normalizedTables.push({
          name: baseName,
          pattern: baseName,
          columns,
          user_specific: false
        });
      } else {
        // Multiple tables with userid suffix - normalize them
        const columns = await this.getTableColumns(tableNames[0]); // Use first table as template
        normalizedTables.push({
          name: baseName,
          pattern: `${baseName}_<userid>`,
          columns,
          user_specific: true
        });
      }
    }

    const schema: Schema = {
      database: this.db.getConnection()?.config.database || 'your_database',
      last_updated: new Date().toISOString(),
      tables: normalizedTables
    };

    await this.saveSchema(schema);
    console.log(`✅ Schema extracted: ${normalizedTables.length} tables`);
    
    return schema;
  }

  private async getTableColumns(tableName: string): Promise<Column[]> {
    const columnsQuery = `
      SELECT 
        COLUMN_NAME,
        DATA_TYPE,
        IS_NULLABLE,
        COLUMN_KEY,
        COLUMN_DEFAULT,
        EXTRA
      FROM information_schema.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
      ORDER BY ORDINAL_POSITION
    `;

    const columns = await this.db.query(columnsQuery, [
      this.db.getConnection()?.config.database || 'your_database',
      tableName
    ]);

    return columns.map(col => ({
      name: col.COLUMN_NAME,
      type: col.DATA_TYPE.toUpperCase(),
      primary_key: col.COLUMN_KEY === 'PRI',
      nullable: col.IS_NULLABLE === 'YES',
      default_value: col.COLUMN_DEFAULT
    }));
  }

  private extractBaseTableName(tableName: string): string {
    // Remove userid suffix pattern: table_name_12345 -> table_name
    const match = tableName.match(/^(.+)_\d+$/);
    return match ? match[1] : tableName;
  }

  private hasUserIdSuffix(tableName: string): boolean {
    return /^.+_\d+$/.test(tableName);
  }

  async loadSchema(): Promise<Schema | null> {
    try {
      const data = await fs.readFile(this.schemaPath, 'utf-8');
      return JSON.parse(data) as Schema;
    } catch (error) {
      return null;
    }
  }

  async saveSchema(schema: Schema): Promise<void> {
    await fs.writeFile(this.schemaPath, JSON.stringify(schema, null, 2));
  }

  async shouldRefreshSchema(): Promise<boolean> {
    try {
      const schema = await this.loadSchema();
      if (!schema) return true;

      const lastUpdated = new Date(schema.last_updated);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      return lastUpdated < thirtyDaysAgo;
    } catch (error) {
      return true;
    }
  }

  async getOrExtractSchema(forceRefresh = false): Promise<Schema> {
    if (forceRefresh || await this.shouldRefreshSchema()) {
      return await this.extractSchema();
    }

    const existingSchema = await this.loadSchema();
    if (existingSchema) {
      console.log('📋 Using existing schema from cache');
      return existingSchema;
    }

    return await this.extractSchema();
  }

  async resolveTableName(abstractTableName: string, userId: string): Promise<string> {
    const schema = await this.loadSchema();
    if (!schema) {
      throw new Error('Schema not loaded');
    }

    const table = schema.tables.find((t: any) => t.name === abstractTableName);
    if (!table) {
      throw new Error(`Table ${abstractTableName} not found in schema`);
    }

    if (table.user_specific) {
      return `${abstractTableName}_${userId}`;
    }

    return abstractTableName;
  }
}
