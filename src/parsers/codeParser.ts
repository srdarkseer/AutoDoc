import fs from 'fs-extra';
import path from 'path';
import { 
  FileAnalysis, 
  FunctionInfo, 
  ClassInfo, 
  InterfaceInfo, 
  ImportInfo
} from '../types';

export class CodeParser {
  private parsers: Record<string, (content: string, filePath: string) => Promise<FileAnalysis>>;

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

  public async parseFile(filePath: string): Promise<FileAnalysis> {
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
      throw new Error(`Failed to parse file ${filePath}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private detectLanguage(filePath: string): string {
    const ext = path.extname(filePath).toLowerCase();
    const languageMap: Record<string, string> = {
      '.js': 'javascript',
      '.jsx': 'javascript',
      '.ts': 'typescript',
      '.tsx': 'typescript',
      '.py': 'python',
      '.java': 'java',
      '.go': 'go',
      '.rs': 'rust',
      '.cpp': 'cpp',
      '.c': 'c',
      '.cs': 'csharp',
      '.php': 'php',
      '.rb': 'ruby',
      '.swift': 'swift',
      '.kt': 'kotlin',
      '.scala': 'scala',
      '.clj': 'clojure',
      '.hs': 'haskell',
      '.ml': 'ocaml',
      '.fs': 'fsharp',
      '.vb': 'vbnet',
      '.r': 'r',
      '.m': 'matlab',
      '.pl': 'perl',
      '.sh': 'shell',
      '.bash': 'shell',
      '.zsh': 'shell',
      '.fish': 'shell',
      '.ps1': 'powershell',
      '.bat': 'batch',
      '.cmd': 'batch',
      '.html': 'html',
      '.css': 'css',
      '.scss': 'scss',
      '.sass': 'sass',
      '.less': 'less',
      '.styl': 'stylus',
      '.xml': 'xml',
      '.json': 'json',
      '.yaml': 'yaml',
      '.yml': 'yaml',
      '.toml': 'toml',
      '.ini': 'ini',
      '.env': 'environment',
      '.md': 'markdown',
      '.txt': 'text',
      '.sql': 'sql',
      '.graphql': 'graphql',
      '.gql': 'graphql'
    };
    return languageMap[ext] || 'unknown';
  }

  private async parseJavaScript(content: string, _filePath: string): Promise<FileAnalysis> {
    const lines = content.split('\n');
    const analysis: FileAnalysis = {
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

    let match: RegExpExecArray | null;
    
    // Extract functions
    while ((match = functionRegex.exec(content)) !== null) {
      analysis.functions!.push({
        name: match[1] || match[2] || match[3] || '',
        line: this.getLineNumber(content, match.index),
        type: match[1] ? 'function' : 'arrow'
      });
    }

    // Extract classes
    while ((match = classRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.classes!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract imports
    while ((match = importRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.imports!.push({
          module: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract exports
    while ((match = exportRegex.exec(content)) !== null) {
      const exportName = match[1] || match[2] || match[3] || match[4] || match[5] || '';
      if (exportName) {
        analysis.exports!.push({
          name: exportName,
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract comments
    while ((match = commentRegex.exec(content)) !== null) {
      analysis.comments!.push({
        content: match[1] || match[0],
        line: this.getLineNumber(content, match.index),
        type: match[1] ? 'line' : 'block'
      });
    }

    return analysis;
  }

  private async parseTypeScript(content: string, filePath: string): Promise<FileAnalysis> {
    // TypeScript parsing extends JavaScript parsing
    const jsAnalysis = await this.parseJavaScript(content, filePath);
    jsAnalysis.language = 'typescript';

    // Add TypeScript-specific parsing
    const interfaceRegex = /interface\s+(\w+)/g;
    const typeRegex = /type\s+(\w+)/g;
    const decoratorRegex = /@(\w+)/g;

    let match: RegExpExecArray | null;

    // Extract interfaces
    while ((match = interfaceRegex.exec(content)) !== null) {
      if (match[1]) {
        if (!jsAnalysis.interfaces) jsAnalysis.interfaces = [];
        jsAnalysis.interfaces.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract type definitions
    while ((match = typeRegex.exec(content)) !== null) {
      if (match[1]) {
        if (!jsAnalysis.types) jsAnalysis.types = [];
        jsAnalysis.types.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract decorators
    while ((match = decoratorRegex.exec(content)) !== null) {
      if (match[1]) {
        if (!jsAnalysis.decorators) jsAnalysis.decorators = [];
        jsAnalysis.decorators.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    return jsAnalysis;
  }

  private async parsePython(content: string, _filePath: string): Promise<FileAnalysis> {
    const lines = content.split('\n');
    const analysis: FileAnalysis = {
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

    let match: RegExpExecArray | null;

    // Extract functions
    while ((match = functionRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.functions!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract classes
    while ((match = classRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.classes!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract imports
    while ((match = importRegex.exec(content)) !== null) {
      if (match[2]) {
        const importInfo: ImportInfo = {
          module: match[2],
          line: this.getLineNumber(content, match.index)
        };
        if (match[1]) {
          importInfo.from = match[1];
        }
        analysis.imports!.push(importInfo);
      }
    }

    // Extract comments
    while ((match = commentRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.comments!.push({
          content: match[1],
          line: this.getLineNumber(content, match.index),
          type: 'line'
        });
      }
    }

    return analysis;
  }

  private async parseJava(content: string, _filePath: string): Promise<FileAnalysis> {
    const lines = content.split('\n');
    const analysis: FileAnalysis = {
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

    let match: RegExpExecArray | null;

    // Extract functions/methods
    while ((match = functionRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.functions!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract classes
    while ((match = classRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.classes!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract imports
    while ((match = importRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.imports!.push({
          module: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract package declarations
    while ((match = packageRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.packages!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract comments
    while ((match = commentRegex.exec(content)) !== null) {
      analysis.comments!.push({
        content: match[1] || match[0],
        line: this.getLineNumber(content, match.index),
        type: match[1] ? 'line' : 'block'
      });
    }

    return analysis;
  }

  private async parseGo(content: string, _filePath: string): Promise<FileAnalysis> {
    const lines = content.split('\n');
    const analysis: FileAnalysis = {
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

    let match: RegExpExecArray | null;

    // Extract functions
    while ((match = functionRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.functions!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract structs
    while ((match = structRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.structs!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract imports
    while ((match = importRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.imports!.push({
          module: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract package declarations
    while ((match = packageRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.packages!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract comments
    while ((match = commentRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.comments!.push({
          content: match[1],
          line: this.getLineNumber(content, match.index),
          type: 'line'
        });
      }
    }

    return analysis;
  }

  private async parseRust(content: string, _filePath: string): Promise<FileAnalysis> {
    const lines = content.split('\n');
    const analysis: FileAnalysis = {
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

    let match: RegExpExecArray | null;

    // Extract functions
    while ((match = functionRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.functions!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract structs
    while ((match = structRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.structs!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract enums
    while ((match = enumRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.enums!.push({
          name: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract imports
    while ((match = importRegex.exec(content)) !== null) {
      if (match[1]) {
        analysis.imports!.push({
          module: match[1],
          line: this.getLineNumber(content, match.index)
        });
      }
    }

    // Extract comments
    while ((match = commentRegex.exec(content)) !== null) {
      analysis.comments!.push({
        content: match[1] || match[0],
        line: this.getLineNumber(content, match.index),
        type: match[1] ? 'line' : 'block'
      });
    }

    return analysis;
  }

  private getLineNumber(content: string, index: number): number {
    return content.substring(0, index).split('\n').length;
  }
}
