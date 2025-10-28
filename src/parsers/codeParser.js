const fs = require('fs-extra');
const path = require('path');

class CodeParser {
  constructor() {
    this.parsers = {
      javascript: this.parseJavaScript.bind(this),
      typescript: this.parseTypeScript.bind(this),
      python: this.parsePython.bind(this),
      java: this.parseJava.bind(this),
      go: this.parseGo.bind(this),
      rust: this.parseRust.bind(this)
    };
  }

  async parseFile(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf8');
      const language = this.detectLanguage(filePath);
      
      const parser = this.parsers[language];
      if (!parser) {
        return {
          language: 'unknown',
          content,
          lines: content.split('\n').length,
          size: content.length
        };
      }

      return await parser(content, filePath);
    } catch (error) {
      throw new Error(`Failed to parse file ${filePath}: ${error.message}`);
    }
  }

  detectLanguage(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const languageMap = {
      '.js': 'javascript',
      '.jsx': 'javascript',
      '.ts': 'typescript',
      '.tsx': 'typescript',
      '.py': 'python',
      '.java': 'java',
      '.go': 'go',
      '.rs': 'rust'
    };
    return languageMap[ext] || 'unknown';
  }

  parseJavaScript(content, filePath) {
    const lines = content.split('\n');
    const analysis = {
      language: 'javascript',
      content,
      lines: lines.length,
      size: content.length,
      functions: [],
      classes: [],
      imports: [],
      exports: [],
      comments: [],
      variables: []
    };

    // Simple regex-based parsing for JavaScript
    const functionRegex = /(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s+)?\(|(\w+)\s*:\s*(?:async\s+)?function)/g;
    const classRegex = /class\s+(\w+)/g;
    const importRegex = /import\s+.*?from\s+['"]([^'"]+)['"]/g;
    const exportRegex = /export\s+(?:default\s+)?(?:function\s+(\w+)|class\s+(\w+)|const\s+(\w+)|let\s+(\w+)|var\s+(\w+))/g;
    const commentRegex = /\/\/(.*)|\/\*[\s\S]*?\*\//g;

    let match;
    
    // Extract functions
    while ((match = functionRegex.exec(content)) !== null) {
      analysis.functions.push({
        name: match[1] || match[2] || match[3],
        line: this.getLineNumber(content, match.index),
        type: match[1] ? 'function' : 'arrow'
      });
    }

    // Extract classes
    while ((match = classRegex.exec(content)) !== null) {
      analysis.classes.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract imports
    while ((match = importRegex.exec(content)) !== null) {
      analysis.imports.push({
        module: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract exports
    while ((match = exportRegex.exec(content)) !== null) {
      analysis.exports.push({
        name: match[1] || match[2] || match[3] || match[4] || match[5],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract comments
    while ((match = commentRegex.exec(content)) !== null) {
      analysis.comments.push({
        content: match[1] || match[0],
        line: this.getLineNumber(content, match.index),
        type: match[1] ? 'line' : 'block'
      });
    }

    return analysis;
  }

  parseTypeScript(content, filePath) {
    // TypeScript parsing extends JavaScript parsing
    const jsAnalysis = this.parseJavaScript(content, filePath);
    jsAnalysis.language = 'typescript';

    // Add TypeScript-specific parsing
    const interfaceRegex = /interface\s+(\w+)/g;
    const typeRegex = /type\s+(\w+)/g;
    const decoratorRegex = /@(\w+)/g;

    let match;

    // Extract interfaces
    while ((match = interfaceRegex.exec(content)) !== null) {
      jsAnalysis.interfaces = jsAnalysis.interfaces || [];
      jsAnalysis.interfaces.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract type definitions
    while ((match = typeRegex.exec(content)) !== null) {
      jsAnalysis.types = jsAnalysis.types || [];
      jsAnalysis.types.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract decorators
    while ((match = decoratorRegex.exec(content)) !== null) {
      jsAnalysis.decorators = jsAnalysis.decorators || [];
      jsAnalysis.decorators.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    return jsAnalysis;
  }

  parsePython(content, filePath) {
    const lines = content.split('\n');
    const analysis = {
      language: 'python',
      content,
      lines: lines.length,
      size: content.length,
      functions: [],
      classes: [],
      imports: [],
      comments: [],
      variables: []
    };

    const functionRegex = /def\s+(\w+)/g;
    const classRegex = /class\s+(\w+)/g;
    const importRegex = /(?:from\s+(\S+)\s+)?import\s+(\S+)/g;
    const commentRegex = /#(.*)/g;

    let match;

    // Extract functions
    while ((match = functionRegex.exec(content)) !== null) {
      analysis.functions.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract classes
    while ((match = classRegex.exec(content)) !== null) {
      analysis.classes.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract imports
    while ((match = importRegex.exec(content)) !== null) {
      analysis.imports.push({
        module: match[2],
        from: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract comments
    while ((match = commentRegex.exec(content)) !== null) {
      analysis.comments.push({
        content: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    return analysis;
  }

  parseJava(content, filePath) {
    const lines = content.split('\n');
    const analysis = {
      language: 'java',
      content,
      lines: lines.length,
      size: content.length,
      functions: [],
      classes: [],
      imports: [],
      comments: [],
      packages: []
    };

    const functionRegex = /(?:public|private|protected)?\s*(?:static\s+)?(?:final\s+)?\w+\s+(\w+)\s*\(/g;
    const classRegex = /(?:public|private|protected)?\s*(?:final\s+)?class\s+(\w+)/g;
    const importRegex = /import\s+([^;]+);/g;
    const packageRegex = /package\s+([^;]+);/g;
    const commentRegex = /\/\/(.*)|\/\*[\s\S]*?\*\//g;

    let match;

    // Extract functions/methods
    while ((match = functionRegex.exec(content)) !== null) {
      analysis.functions.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract classes
    while ((match = classRegex.exec(content)) !== null) {
      analysis.classes.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract imports
    while ((match = importRegex.exec(content)) !== null) {
      analysis.imports.push({
        module: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract package declarations
    while ((match = packageRegex.exec(content)) !== null) {
      analysis.packages.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract comments
    while ((match = commentRegex.exec(content)) !== null) {
      analysis.comments.push({
        content: match[1] || match[0],
        line: this.getLineNumber(content, match.index),
        type: match[1] ? 'line' : 'block'
      });
    }

    return analysis;
  }

  parseGo(content, filePath) {
    const lines = content.split('\n');
    const analysis = {
      language: 'go',
      content,
      lines: lines.length,
      size: content.length,
      functions: [],
      structs: [],
      imports: [],
      comments: [],
      packages: []
    };

    const functionRegex = /func\s+(\w+)/g;
    const structRegex = /type\s+(\w+)\s+struct/g;
    const importRegex = /import\s+["']([^"']+)["']/g;
    const packageRegex = /package\s+(\w+)/g;
    const commentRegex = /\/\/(.*)/g;

    let match;

    // Extract functions
    while ((match = functionRegex.exec(content)) !== null) {
      analysis.functions.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract structs
    while ((match = structRegex.exec(content)) !== null) {
      analysis.structs.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract imports
    while ((match = importRegex.exec(content)) !== null) {
      analysis.imports.push({
        module: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract package declarations
    while ((match = packageRegex.exec(content)) !== null) {
      analysis.packages.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract comments
    while ((match = commentRegex.exec(content)) !== null) {
      analysis.comments.push({
        content: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    return analysis;
  }

  parseRust(content, filePath) {
    const lines = content.split('\n');
    const analysis = {
      language: 'rust',
      content,
      lines: lines.length,
      size: content.length,
      functions: [],
      structs: [],
      enums: [],
      imports: [],
      comments: []
    };

    const functionRegex = /fn\s+(\w+)/g;
    const structRegex = /struct\s+(\w+)/g;
    const enumRegex = /enum\s+(\w+)/g;
    const importRegex = /use\s+([^;]+);/g;
    const commentRegex = /\/\/(.*)|\/\*[\s\S]*?\*\//g;

    let match;

    // Extract functions
    while ((match = functionRegex.exec(content)) !== null) {
      analysis.functions.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract structs
    while ((match = structRegex.exec(content)) !== null) {
      analysis.structs.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract enums
    while ((match = enumRegex.exec(content)) !== null) {
      analysis.enums.push({
        name: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract imports
    while ((match = importRegex.exec(content)) !== null) {
      analysis.imports.push({
        module: match[1],
        line: this.getLineNumber(content, match.index)
      });
    }

    // Extract comments
    while ((match = commentRegex.exec(content)) !== null) {
      analysis.comments.push({
        content: match[1] || match[0],
        line: this.getLineNumber(content, match.index),
        type: match[1] ? 'line' : 'block'
      });
    }

    return analysis;
  }

  getLineNumber(content, index) {
    return content.substring(0, index).split('\n').length;
  }
}

module.exports = { CodeParser };
