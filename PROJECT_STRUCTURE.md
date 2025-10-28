# AutoDoc Project Structure

```
autodoc/
├── src/                    # Node.js backend source
│   ├── index.js           # Main application entry
│   ├── analyzers/         # Code analysis modules
│   ├── parsers/           # File parsing utilities
│   ├── generators/        # Documentation generators
│   └── database/          # Database operations
├── python-service/        # Python AI service
│   ├── app.py            # Flask application
│   ├── llm/              # LLM integration
│   └── requirements.txt  # Python dependencies
├── bin/                   # CLI executable
│   └── autodoc.js        # CLI entry point
├── templates/            # Documentation templates
├── output/               # Generated documentation
├── database/             # SQLite database files
└── tests/                # Test files
```
