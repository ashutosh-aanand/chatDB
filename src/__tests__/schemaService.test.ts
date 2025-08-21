import { SchemaService } from '../services/schemaService.js';
import { DatabaseConnection } from '../database/connection.js';
import { DatabaseConfig } from '../types/index.js';

// Mock the database connection
jest.mock('../database/connection.js');

describe('SchemaService', () => {
  let schemaService: SchemaService;
  let mockDb: jest.Mocked<DatabaseConnection>;

  beforeEach(() => {
    const dbConfig: DatabaseConfig = {
      host: 'localhost',
      port: 3306,
      user: 'test',
      password: 'test',
      database: 'your_database'
    };

    mockDb = new DatabaseConnection(dbConfig) as jest.Mocked<DatabaseConnection>;
    schemaService = new SchemaService(mockDb);
  });

  describe('extractBaseTableName', () => {
    it('should extract base name from table with userid suffix', () => {
      const result = (schemaService as any).extractBaseTableName('wa_sent_details_12345');
      expect(result).toBe('wa_sent_details');
    });

    it('should return original name for table without suffix', () => {
      const result = (schemaService as any).extractBaseTableName('users');
      expect(result).toBe('users');
    });
  });

  describe('hasUserIdSuffix', () => {
    it('should return true for table with userid suffix', () => {
      const result = (schemaService as any).hasUserIdSuffix('wa_sent_details_12345');
      expect(result).toBe(true);
    });

    it('should return false for table without suffix', () => {
      const result = (schemaService as any).hasUserIdSuffix('users');
      expect(result).toBe(false);
    });
  });

  describe('shouldRefreshSchema', () => {
    it('should return true when schema file is missing', async () => {
      const result = await schemaService.shouldRefreshSchema();
      expect(result).toBe(true);
    });
  });
});
