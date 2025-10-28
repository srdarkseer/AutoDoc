# AutoDoc - Intelligent Code & API Documentation Generator

A platform that analyzes source code or APIs and generates human-readable documentation, examples, and diagrams using AI.

## Features

- 🔍 **Code Analysis**: Automatically analyzes source code structure and dependencies
- 🤖 **AI-Powered**: Uses LLM to generate intelligent explanations and summaries
- 📚 **API Documentation**: Supports OpenAPI/Swagger documentation generation
- 📊 **Diagram Generation**: Creates visual diagrams using Mermaid
- 🖥️ **CLI Tool**: Easy-to-use command line interface (`npx autodoc my-project`)
- 📝 **Markdown Export**: Clean, developer-friendly documentation output
- 💾 **History Tracking**: Stores documentation history and versions

## Tech Stack

- **Node.js**: File ingestion, parsing, and project structure analysis
- **Python**: LLM integration for documentation generation
- **SQLite**: Local storage for docs and history
- **Markdown**: Clean documentation output format

## Quick Start

```bash
# Install globally
npm install -g autodoc

# Generate documentation for a project
npx autodoc my-project

# Or use the CLI directly
autodoc analyze ./src --output ./docs
```

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run Python AI service
npm run python:start

# Run tests
npm test
```

## License

MIT
