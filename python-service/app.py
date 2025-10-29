from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
import sys
from typing import Dict, List, Any, Optional
from datetime import datetime
import requests
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

class LLMService:
    """Service for integrating with various LLM providers"""
    
    def __init__(self):
        self.openai_api_key = os.getenv('OPENAI_API_KEY')
        self.anthropic_api_key = os.getenv('ANTHROPIC_API_KEY')
        self.default_provider = os.getenv('LLM_PROVIDER', 'openai')
    
    def generate_documentation(self, code_analysis: Dict[str, Any], options: Dict[str, Any] = None) -> Dict[str, Any]:
        """Generate intelligent documentation using LLM"""
        
        if options is None:
            options = {}
        
        # Prepare the prompt
        prompt = self._build_documentation_prompt(code_analysis, options)
        
        # Generate documentation based on provider
        if self.default_provider == 'openai' and self.openai_api_key:
            return self._generate_with_openai(prompt, options)
        elif self.default_provider == 'anthropic' and self.anthropic_api_key:
            return self._generate_with_anthropic(prompt, options)
        else:
            # Fallback to mock generation
            return self._generate_mock_documentation(code_analysis, options)
    
    def _build_documentation_prompt(self, analysis: Dict[str, Any], options: Dict[str, Any]) -> str:
        """Build a comprehensive prompt for documentation generation"""
        
        prompt = f"""
You are an expert software documentation generator. Analyze the following code project and generate comprehensive, human-readable documentation.

Project Analysis:
- Project Path: {analysis.get('projectPath', 'Unknown')}
- Total Files: {analysis.get('statistics', {}).get('totalFiles', 0)}
- Languages: {', '.join(analysis.get('statistics', {}).get('languages', {}).keys())}
- Functions: {analysis.get('statistics', {}).get('functions', 0)}
- Classes: {analysis.get('statistics', {}).get('classes', 0)}

Project Structure:
{self._format_project_structure(analysis.get('structure', {}))}

Dependencies:
{self._format_dependencies(analysis.get('dependencies', {}))}

Code Analysis:
{self._format_code_analysis(analysis.get('files', []))}

Please generate:
1. A comprehensive project overview
2. Detailed API documentation for each function/class
3. Usage examples and code snippets
4. Architecture diagrams (in Mermaid format)
5. Setup and installation instructions
6. Contributing guidelines

Format the output as clean, professional markdown with proper headings, code blocks, and examples.
"""
        
        return prompt
    
    def _format_project_structure(self, structure: Dict[str, Any]) -> str:
        """Format project structure for the prompt"""
        if not structure:
            return "No structure information available"
        
        formatted = f"""
Root: {structure.get('root', 'Unknown')}
Total Files: {structure.get('totalFiles', 0)}
Total Directories: {structure.get('totalDirectories', 0)}
Max Depth: {structure.get('maxDepth', 0)}
"""
        return formatted
    
    def _format_dependencies(self, dependencies: Dict[str, Any]) -> str:
        """Format dependencies for the prompt"""
        if not dependencies:
            return "No dependency information available"
        
        formatted = ""
        for lang, deps in dependencies.items():
            if deps:
                formatted += f"\n{lang.upper()} Dependencies:\n"
                if isinstance(deps, dict):
                    for key, value in deps.items():
                        if isinstance(value, dict) and value:
                            formatted += f"  {key}: {', '.join([f'{k}:{v}' for k, v in value.items()])}\n"
                        else:
                            formatted += f"  {key}: {value}\n"
        
        return formatted
    
    def _format_code_analysis(self, files: List[Dict[str, Any]]) -> str:
        """Format code analysis for the prompt"""
        if not files:
            return "No code analysis available"
        
        formatted = ""
        for file in files[:10]:  # Limit to first 10 files to avoid token limits
            formatted += f"\nFile: {file.get('relativePath', 'Unknown')}\n"
            formatted += f"Language: {file.get('language', 'Unknown')}\n"
            formatted += f"Size: {file.get('size', 0)} bytes\n"
            
            analysis = file.get('analysis', {})
            if analysis and not analysis.get('error'):
                if analysis.get('functions'):
                    formatted += f"Functions: {', '.join([f['name'] for f in analysis['functions']])}\n"
                if analysis.get('classes'):
                    formatted += f"Classes: {', '.join([c['name'] for c in analysis['classes']])}\n"
                if analysis.get('imports'):
                    formatted += f"Imports: {', '.join([i['module'] for i in analysis['imports']])}\n"
        
        return formatted
    
    def _generate_with_openai(self, prompt: str, options: Dict[str, Any]) -> Dict[str, Any]:
        """Generate documentation using OpenAI API"""
        try:
            headers = {
                'Authorization': f'Bearer {self.openai_api_key}',
                'Content-Type': 'application/json'
            }
            
            data = {
                'model': options.get('model', 'gpt-4'),
                'messages': [
                    {'role': 'system', 'content': 'You are an expert software documentation generator.'},
                    {'role': 'user', 'content': prompt}
                ],
                'max_tokens': options.get('max_tokens', 4000),
                'temperature': options.get('temperature', 0.7)
            }
            
            response = requests.post(
                'https://api.openai.com/v1/chat/completions',
                headers=headers,
                json=data,
                timeout=60
            )
            
            if response.status_code == 200:
                result = response.json()
                content = result['choices'][0]['message']['content']
                return {
                    'success': True,
                    'content': content,
                    'provider': 'openai',
                    'model': data['model']
                }
            else:
                logger.error(f"OpenAI API error: {response.status_code} - {response.text}")
                return self._generate_mock_documentation({}, options)
                
        except Exception as e:
            logger.error(f"OpenAI API request failed: {str(e)}")
            return self._generate_mock_documentation({}, options)
    
    def _generate_with_anthropic(self, prompt: str, options: Dict[str, Any]) -> Dict[str, Any]:
        """Generate documentation using Anthropic API"""
        try:
            headers = {
                'x-api-key': self.anthropic_api_key,
                'Content-Type': 'application/json',
                'anthropic-version': '2023-06-01'
            }
            
            data = {
                'model': options.get('model', 'claude-3-sonnet-20240229'),
                'max_tokens': options.get('max_tokens', 4000),
                'messages': [
                    {'role': 'user', 'content': prompt}
                ]
            }
            
            response = requests.post(
                'https://api.anthropic.com/v1/messages',
                headers=headers,
                json=data,
                timeout=60
            )
            
            if response.status_code == 200:
                result = response.json()
                content = result['content'][0]['text']
                return {
                    'success': True,
                    'content': content,
                    'provider': 'anthropic',
                    'model': data['model']
                }
            else:
                logger.error(f"Anthropic API error: {response.status_code} - {response.text}")
                return self._generate_mock_documentation({}, options)
                
        except Exception as e:
            logger.error(f"Anthropic API request failed: {str(e)}")
            return self._generate_mock_documentation({}, options)
    
    def _generate_mock_documentation(self, analysis: Dict[str, Any], options: Dict[str, Any]) -> Dict[str, Any]:
        """Generate mock documentation when no LLM provider is available"""
        
        mock_content = f"""# Project Documentation

## Overview
This is auto-generated documentation for your project.

## Project Statistics
- Total Files: {analysis.get('statistics', {}).get('totalFiles', 0)}
- Languages: {', '.join(analysis.get('statistics', {}).get('languages', {}).keys())}
- Functions: {analysis.get('statistics', {}).get('functions', 0)}
- Classes: {analysis.get('statistics', {}).get('classes', 0)}

## Getting Started
To use this project:

1. Install dependencies
2. Run the application
3. Follow the examples

## API Reference
The project contains the following main components:

### Functions
{self._generate_function_docs(analysis.get('files', []))}

### Classes
{self._generate_class_docs(analysis.get('files', []))}

## Examples
```javascript
// Example usage
const example = new ExampleClass();
example.doSomething();
```

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---
*This documentation was generated by AutoDoc*
"""
        
        return {
            'success': True,
            'content': mock_content,
            'provider': 'mock',
            'model': 'mock-generator'
        }
    
    def _generate_function_docs(self, files: List[Dict[str, Any]]) -> str:
        """Generate function documentation"""
        docs = ""
        for file in files:
            analysis = file.get('analysis', {})
            if analysis and analysis.get('functions'):
                for func in analysis['functions']:
                    docs += f"- `{func['name']}()` - Function at line {func['line']}\n"
        return docs if docs else "No functions found."
    
    def _generate_class_docs(self, files: List[Dict[str, Any]]) -> str:
        """Generate class documentation"""
        docs = ""
        for file in files:
            analysis = file.get('analysis', {})
            if analysis and analysis.get('classes'):
                for cls in analysis['classes']:
                    docs += f"- `{cls['name']}` - Class at line {cls['line']}\n"
        return docs if docs else "No classes found."

# Initialize LLM service
llm_service = LLMService()

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'OK',
        'service': 'AutoDoc Python AI Service',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/generate-docs', methods=['POST'])
def generate_documentation():
    """Generate documentation using LLM"""
    try:
        data = request.get_json()
        
        if not data or 'analysis' not in data:
            return jsonify({
                'success': False,
                'error': 'Analysis data is required'
            }), 400
        
        analysis = data['analysis']
        options = data.get('options', {})
        
        logger.info(f"Generating documentation for project: {analysis.get('projectPath', 'Unknown')}")
        
        result = llm_service.generate_documentation(analysis, options)
        
        return jsonify(result)
        
    except Exception as e:
        logger.error(f"Documentation generation failed: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/analyze-code', methods=['POST'])
def analyze_code():
    """Analyze code snippets for better understanding"""
    try:
        data = request.get_json()
        
        if not data or 'code' not in data:
            return jsonify({
                'success': False,
                'error': 'Code content is required'
            }), 400
        
        code = data['code']
        language = data.get('language', 'unknown')
        
        # Simple code analysis
        analysis = {
            'lines': len(code.split('\n')),
            'characters': len(code),
            'language': language,
            'complexity': 'low' if len(code.split('\n')) < 50 else 'medium' if len(code.split('\n')) < 200 else 'high'
        }
        
        return jsonify({
            'success': True,
            'analysis': analysis
        })
        
    except Exception as e:
        logger.error(f"Code analysis failed: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/generate-diagram', methods=['POST'])
def generate_diagram():
    """Generate Mermaid diagrams for project structure"""
    try:
        data = request.get_json()
        
        if not data or 'structure' not in data:
            return jsonify({
                'success': False,
                'error': 'Structure data is required'
            }), 400
        
        structure = data['structure']
        diagram_type = data.get('type', 'flowchart')
        
        # Generate Mermaid diagram
        mermaid_code = generate_mermaid_diagram(structure, diagram_type)
        
        return jsonify({
            'success': True,
            'diagram': mermaid_code,
            'type': diagram_type
        })
        
    except Exception as e:
        logger.error(f"Diagram generation failed: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

def generate_mermaid_diagram(structure: Dict[str, Any], diagram_type: str) -> str:
    """Generate Mermaid diagram code"""
    
    if diagram_type == 'flowchart':
        return """graph TD
    A[Project Root] --> B[Source Code]
    A --> C[Tests]
    A --> D[Docs]
    B --> E[Components]
    B --> F[Utils]
    C --> G[Unit Tests]
    C --> H[Integration Tests]
"""
    
    elif diagram_type == 'class':
        return """classDiagram
    class Project {
        +String name
        +String version
        +analyze()
        +generateDocs()
    }
    class Analyzer {
        +parseFiles()
        +extractStructure()
    }
    Project --> Analyzer
"""
    
    else:
        return """graph LR
    A[Input] --> B[Analysis]
    B --> C[Documentation]
    C --> D[Output]
"""

if __name__ == '__main__':
    port = int(os.getenv('PYTHON_SERVICE_PORT', 5000))
    debug = os.getenv('FLASK_DEBUG', 'False').lower() == 'true'
    
    logger.info(f"Starting AutoDoc Python AI Service on port {port}")
    app.run(host='0.0.0.0', port=port, debug=debug)
