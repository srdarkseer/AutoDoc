# AutoDoc - Intelligent Code & API Documentation Generator

## 🚀 Quick Start

```bash
# Install globally
npm install -g autodoc

# Analyze a project
autodoc analyze ./my-project

# Start the server
autodoc serve

# Initialize configuration
autodoc init
```

## 📋 Features

- ✅ **TypeScript Support** - Full TypeScript implementation with comprehensive type definitions
- ✅ **Multi-language Analysis** - Supports JavaScript, TypeScript, Python, Java, Go, Rust, and more
- ✅ **AI-Powered Documentation** - Uses OpenAI GPT or Anthropic Claude for intelligent documentation generation
- ✅ **CLI Tool** - Easy-to-use command line interface
- ✅ **REST API** - Full REST API for integration with other tools
- ✅ **Database Storage** - SQLite database for storing analysis history and documentation
- ✅ **Project Structure Analysis** - Analyzes project structure, dependencies, and code patterns
- ✅ **Dependency Analysis** - Supports Node.js, Python, Java, Go, and Rust dependencies

## 🛠️ Tech Stack

- **Backend**: Node.js + TypeScript + Express
- **AI Service**: Python + Flask + OpenAI/Anthropic APIs
- **Database**: SQLite
- **CLI**: Commander.js + Chalk + Ora
- **Documentation**: Markdown with Mermaid diagrams

## 📁 Project Structure

```
autodoc/
├── src/                    # TypeScript source code
│   ├── analyzers/         # Code analysis modules
│   ├── parsers/           # File parsing utilities
│   ├── generators/        # Documentation generators
│   ├── database/         # Database operations
│   └── types/             # TypeScript type definitions
├── python-service/        # Python AI service
├── bin/                   # CLI executable
├── templates/            # Documentation templates
├── output/               # Generated documentation
└── database/             # SQLite database files
```

## 🔧 Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Start development server
npm run dev

# Run Python AI service
npm run python:start

# Run linting
npm run lint

# Run tests
npm test
```

## 🌐 API Endpoints

- `GET /health` - Health check
- `POST /api/analyze` - Analyze a project
- `POST /api/generate-docs` - Generate documentation
- `GET /api/analyses` - Get analysis history
- `GET /api/docs/:id` - Get documentation by ID

## 🤖 AI Integration

The Python service supports multiple LLM providers:

- **OpenAI GPT-4** - Primary recommendation
- **Anthropic Claude** - Alternative option
- **Mock Generator** - Fallback when no API keys are provided

Set your API keys in environment variables:
```bash
export OPENAI_API_KEY="your-key-here"
export ANTHROPIC_API_KEY="your-key-here"
```

## 📊 Supported Languages

- JavaScript/TypeScript
- Python
- Java
- Go
- Rust
- C/C++
- C#
- PHP
- Ruby
- Swift
- Kotlin
- And more...

## 🎯 Use Cases

- **Open Source Projects** - Generate comprehensive documentation for GitHub repositories
- **Enterprise Codebases** - Document large, complex projects
- **API Documentation** - Generate API docs from code analysis
- **Code Reviews** - Understand project structure before reviews
- **Onboarding** - Help new developers understand codebases
- **Compliance** - Generate documentation for regulatory requirements

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📞 Support

- GitHub Issues: [Report bugs and request features](https://github.com/your-org/autodoc/issues)
- Documentation: [Full documentation](https://autodoc.dev)
- Community: [Join our Discord](https://discord.gg/autodoc)

---

**AutoDoc** - Making code documentation effortless and intelligent! 🚀