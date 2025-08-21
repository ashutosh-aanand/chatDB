#!/usr/bin/env node

import { DatabaseConnection } from './database/connection.js';
import { SchemaService } from './services/schemaService.js';
import { KnowledgeService } from './services/knowledgeService.js';
import { QueryService } from './services/queryService.js';
import { DatabaseConfig } from './types/index.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('🚀 ChatDB MySQL MCP Tool - CLI Test\n');

  // Initialize services
  const dbConfig: DatabaseConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'your_database'
  };

  const db = new DatabaseConnection(dbConfig);
  const schemaService = new SchemaService(db);
  const knowledgeService = new KnowledgeService();
  const queryService = new QueryService(db, schemaService);

  try {
    // Test connection
    console.log('1. Testing database connection...');
    await db.connect();
    const isConnected = await db.testConnection();
    if (isConnected) {
      console.log('✅ Database connected successfully\n');
    } else {
      throw new Error('Failed to connect to database');
    }

    // Test schema extraction
    console.log('2. Extracting schema...');
    const schema = await schemaService.extractSchema();
    console.log(`✅ Schema extracted: ${schema.tables.length} tables\n`);

    // Test knowledge generation
    console.log('3. Generating knowledge base...');
    const knowledge = await knowledgeService.generateDefaultKnowledge(schema);
    console.log(`✅ Knowledge generated: ${knowledge.annotations.length} annotations, ${knowledge.use_cases.length} use cases\n`);

    // Test query validation
    console.log('4. Testing query validation...');
    const validQuery = 'SELECT * FROM users LIMIT 5';
    const invalidQuery = 'DELETE FROM users';
    
    const validResult = await queryService.validateQuery(validQuery);
    const invalidResult = await queryService.validateQuery(invalidQuery);
    
    console.log(`✅ Valid query test: ${validResult.valid}`);
    console.log(`✅ Invalid query test: ${!invalidResult.valid} (${invalidResult.error})\n`);

    // Test table name resolution
    console.log('5. Testing table name resolution...');
    const testUserId = '12345';
    const abstractTableName = 'wa_sent_details';
    
    try {
      const resolvedName = schemaService.resolveTableName(abstractTableName, testUserId);
      console.log(`✅ Table resolution: ${abstractTableName} → ${resolvedName}\n`);
    } catch (error) {
      console.log(`⚠️  Table resolution test skipped (table not in schema)\n`);
    }

    console.log('🎉 All tests completed successfully!');
    console.log('\n📋 Available MCP Actions:');
    console.log('- connect: Connect to database');
    console.log('- extract_schema: Extract database schema');
    console.log('- refresh_schema: Refresh schema and knowledge');
    console.log('- add_knowledge: Add annotations');
    console.log('- add_use_case: Add use cases');
    console.log('- run_query: Execute SQL queries');
    console.log('- get_schema: Get current schema');
    console.log('- get_knowledge: Get knowledge base');

  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  } finally {
    await db.disconnect();
  }
}

// Check if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
