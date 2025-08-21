export interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

export interface Column {
  name: string;
  type: string;
  primary_key?: boolean;
  nullable?: boolean;
  default_value?: string;
}

export interface Table {
  name: string;
  pattern: string;
  columns: Column[];
  user_specific?: boolean;
}

export interface Schema {
  database: string;
  last_updated: string;
  tables: Table[];
}

export interface Annotation {
  target: string;
  note: string;
  type: 'table' | 'column' | 'relationship';
}

export interface Knowledge {
  database: string;
  last_updated: string;
  annotations: Annotation[];
  use_cases: string[];
}

export interface QueryResult {
  sql: string;
  rows: any[];
  summary: string;
  execution_time?: number;
}

export interface AddKnowledgeRequest {
  target: string;
  note: string;
  type: 'table' | 'column' | 'relationship';
}

export interface AddUseCaseRequest {
  use_case: string;
}

export interface RunQueryRequest {
  sql: string;
  user_id?: string;
}

export interface SchemaRefreshOptions {
  force?: boolean;
}
