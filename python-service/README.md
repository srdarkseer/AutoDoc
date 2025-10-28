# AutoDoc Python AI Service

This service provides LLM integration for intelligent documentation generation.

## Features

- OpenAI GPT integration
- Anthropic Claude integration
- Mock documentation generation (fallback)
- Code analysis and explanation
- Mermaid diagram generation
- RESTful API endpoints

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Set environment variables:
```bash
export OPENAI_API_KEY="your-openai-key"
export ANTHROPIC_API_KEY="your-anthropic-key"
export LLM_PROVIDER="openai"  # or "anthropic"
export PYTHON_SERVICE_PORT=5000
export FLASK_DEBUG=false
```

3. Run the service:
```bash
python app.py
```

## API Endpoints

- `GET /health` - Health check
- `POST /api/generate-docs` - Generate documentation using LLM
- `POST /api/analyze-code` - Analyze code snippets
- `POST /api/generate-diagram` - Generate Mermaid diagrams

## Usage

The service integrates with the Node.js backend to provide intelligent documentation generation capabilities.
