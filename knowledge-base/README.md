# Knowledge Base Folder

This folder contains all configuration and data files for the ChatDB MySQL MCP Tool, designed for development, QA, and tech ops teams.

## Files

### `restrictions.json`
- **Purpose**: Defines security and operational restrictions for the MCP tool
- **Content**: Query restrictions, table restrictions, rate limiting, compliance settings
- **Usage**: Loaded by the RestrictionService to enforce security policies
- **Security**: Contains sensitive configuration - do not commit to public repositories
- **Setup**: Copy `restrictions.example.json` to `restrictions.json` and customize

### `restrictions.example.json`
- **Purpose**: Template file for creating custom restrictions configuration
- **Usage**: Copy to `restrictions.json` and modify according to your security policies
- **Version Control**: Safe to commit - contains no sensitive information

### `schema.json` (Generated)
- **Purpose**: Stores the extracted and normalized database schema
- **Content**: Table structures, column definitions, user-specific patterns
- **Generation**: Created automatically by `extract_schema` action
- **Refresh**: Auto-refreshed every 30 days or manually via `refresh_schema`

### `knowledge.json` (Generated)
- **Purpose**: Stores business logic annotations and debugging use cases
- **Content**: Table/column annotations, debugging scenarios, relationships
- **Generation**: Created automatically with initial knowledge, enhanced by LLM processing
- **Enhancement**: Continuously improved through developer input and LLM analysis

## Security Notes

- **restrictions.json**: Contains security policies - keep secure
- **Generated files**: May contain sensitive business information
- **Access control**: Ensure only authorized users can modify these files
- **Backup**: Regular backups recommended for business continuity

## File Management

- **Auto-generation**: Schema and knowledge files are created automatically
- **Manual updates**: Restrictions can be modified manually for policy changes
- **Version control**: Consider which files to include in version control
- **Environment-specific**: Different environments may need different restrictions

## Usage

The MCP tool automatically loads these files:
1. **Restrictions**: Applied to all operations for security
2. **Schema**: Used for table resolution and query optimization
3. **Knowledge**: Provides context for LLM processing and debugging queries

## Maintenance

- **Regular review**: Review restrictions for security policy updates
- **Schema refresh**: Refresh schema when database structure changes
- **Knowledge updates**: Continuously improve debugging and business logic understanding
- **Backup strategy**: Implement regular backup and recovery procedures
