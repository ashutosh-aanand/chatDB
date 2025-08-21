import { QueryService } from '../services/queryService.js';
import { SchemaService } from '../services/schemaService.js';
import { DatabaseConnection } from '../database/connection.js';
import { DatabaseConfig } from '../types/index.js';

// Mock the database connection and schema service
jest.mock('../database/connection.js');
jest.mock('../services/schemaService.js');

describe('QueryService', () => {
  let queryService: QueryService;
  let mockDb: jest.Mocked<DatabaseConnection>;
  let mockSchemaService: jest.Mocked<SchemaService>;

  beforeEach(() => {
    const dbConfig: DatabaseConfig = {
      host: 'localhost',
      port: 3306,
      user: 'test',
      password: 'test',
      database: 'your_database'
    };

    mockDb = new DatabaseConnection(dbConfig) as jest.Mocked<DatabaseConnection>;
    mockSchemaService = new SchemaService(mockDb) as jest.Mocked<SchemaService>;
    queryService = new QueryService(mockDb, mockSchemaService);
  });

  describe('validateQuery', () => {
    it('should validate SELECT queries', async () => {
      const result = await queryService.validateQuery('SELECT * FROM users');
      expect(result.valid).toBe(true);
    });

    it('should reject non-SELECT queries', async () => {
      const result = await queryService.validateQuery('DELETE FROM users');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Only SELECT queries are allowed');
    });

    it('should reject queries with dangerous keywords', async () => {
      const result = await queryService.validateQuery('SELECT * FROM users; DROP TABLE users');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('forbidden keyword');
    });
  });

  describe('generateSummary', () => {
    it('should generate summary for empty results', () => {
      const result = (queryService as any).generateSummary([], 'SELECT * FROM users', 100);
      expect(result).toContain('no results');
    });

    it('should generate summary for single row', () => {
      const result = (queryService as any).generateSummary([{ id: 1 }], 'SELECT * FROM users', 100);
      expect(result).toContain('1 row');
    });

    it('should generate summary for multiple rows', () => {
      const result = (queryService as any).generateSummary([{ id: 1 }, { id: 2 }], 'SELECT * FROM users', 100);
      expect(result).toContain('2 rows');
    });
  });
});
