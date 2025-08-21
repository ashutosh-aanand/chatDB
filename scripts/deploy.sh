#!/bin/bash

# ChatDB MySQL MCP Tool - Deployment Script

set -e

echo "🚀 Deploying ChatDB MySQL MCP Tool..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Please install pnpm first."
    exit 1
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp env.example .env
    echo "📝 Please edit .env file with your database credentials before running the tool."
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Build the project
echo "🔨 Building the project..."
pnpm build

# Run tests
echo "🧪 Running tests..."
pnpm test

echo "✅ Deployment completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Edit .env file with your database credentials"
echo "2. Run 'pnpm start' to start the MCP server"
echo "3. Run 'pnpm cli' to test the functionality"
echo "4. Configure MCP in your client using mcp-config.json"
echo ""
echo "🎉 ChatDB MySQL MCP Tool is ready to use!"
