import { ProjectAnalysis, Documentation, DocumentationOptions } from '../types';

export async function generateDocumentation(
  analysis: ProjectAnalysis, 
  template: string = 'default', 
  options: DocumentationOptions = {}
): Promise<Documentation> {
  const documentation: Documentation = {
    id: '',
    analysisId: '',
    template,
    content: '',
    metadata: {
      title: analysis.metadata.package?.name || 'Project Documentation',
      description: analysis.metadata.package?.description || 'Auto-generated documentation',
      version: analysis.metadata.package?.version || '1.0.0',
      author: 'AutoDoc',
      generatedBy: 'AutoDoc v1.0.0',
      template,
      options
    },
    timestamp: new Date().toISOString()
  };

  // Generate markdown content
  documentation.content = generateMarkdownContent(analysis, options);

  return documentation;
}

function generateMarkdownContent(analysis: ProjectAnalysis, options: DocumentationOptions): string {
  let content = '';

  // Title and metadata
  content += `# ${analysis.metadata.package?.name || 'Project Documentation'}\n\n`;
  
  if (analysis.metadata.package?.description) {
    content += `${analysis.metadata.package.description}\n\n`;
  }

  // Project overview
  content += '## Project Overview\n\n';
  content += `- **Total Files**: ${analysis.statistics.totalFiles}\n`;
  content += `- **Total Size**: ${formatBytes(analysis.statistics.totalSize)}\n`;
  content += `- **Languages**: ${Object.keys(analysis.statistics.languages).join(', ')}\n`;
  content += `- **Functions**: ${analysis.statistics.functions}\n`;
  content += `- **Classes**: ${analysis.statistics.classes}\n\n`;

  // Project structure
  content += '## Project Structure\n\n';
  content += generateStructureMarkdown(analysis.structure);

  // Dependencies
  content += '## Dependencies\n\n';
  content += generateDependenciesMarkdown(analysis.dependencies);

  // Code analysis
  content += '## Code Analysis\n\n';
  content += generateCodeAnalysisMarkdown(analysis.files, options);

  return content;
}

function generateStructureMarkdown(structure: any): string {
  let content = '```\n';
  content += generateTreeStructure(structure.directories, structure.files, 0);
  content += '```\n\n';
  return content;
}

function generateTreeStructure(directories: any[], files: any[], depth: number): string {
  let content = '';
  const indent = '  '.repeat(depth);

  // Add directories
  directories.forEach(dir => {
    content += `${indent}📁 ${dir.name}/\n`;
    if (dir.children && dir.children.length > 0) {
      content += generateTreeStructure(dir.children, [], depth + 1);
    }
  });

  // Add files
  files.forEach(file => {
    const icon = getFileIcon(file.extension);
    content += `${indent}${icon} ${file.name}\n`;
  });

  return content;
}

function generateDependenciesMarkdown(dependencies: any): string {
  let content = '';

  if (dependencies.node?.hasPackageJson) {
    content += '### Node.js Dependencies\n\n';
    const deps = dependencies.node.dependencies;
    const devDeps = dependencies.node.devDependencies;
    
    if (Object.keys(deps).length > 0) {
      content += '**Production Dependencies:**\n';
      Object.entries(deps).forEach(([name, version]) => {
        content += `- ${name}: ${version}\n`;
      });
      content += '\n';
    }

    if (Object.keys(devDeps).length > 0) {
      content += '**Development Dependencies:**\n';
      Object.entries(devDeps).forEach(([name, version]) => {
        content += `- ${name}: ${version}\n`;
      });
      content += '\n';
    }
  }

  if (dependencies.python?.hasRequirements) {
    content += '### Python Dependencies\n\n';
    dependencies.python.dependencies.forEach((dep: any) => {
      content += `- ${dep.name}: ${dep.version}\n`;
    });
    content += '\n';
  }

  if (dependencies.go?.hasGoMod) {
    content += '### Go Dependencies\n\n';
    dependencies.go.dependencies.forEach((dep: any) => {
      content += `- ${dep.name}: ${dep.version}\n`;
    });
    content += '\n';
  }

  return content;
}

function generateCodeAnalysisMarkdown(files: any[], _options: DocumentationOptions): string {
  let content = '';

  // Group files by language
  const filesByLanguage: Record<string, any[]> = {};
  files.forEach(file => {
    const language = file.language || 'unknown';
    if (!filesByLanguage[language]) {
      filesByLanguage[language] = [];
    }
    filesByLanguage[language].push(file);
  });

  Object.entries(filesByLanguage).forEach(([language, languageFiles]) => {
    content += `### ${language.charAt(0).toUpperCase() + language.slice(1)} Files\n\n`;
    
    languageFiles.forEach(file => {
      if (file.relativePath) {
        content += `#### ${file.relativePath}\n\n`;
      }
      
      if (file.analysis && !file.analysis.error) {
        const analysis = file.analysis;
        
        if (analysis.functions && analysis.functions.length > 0) {
          content += '**Functions:**\n';
          analysis.functions.forEach((func: any) => {
            content += `- \`${func.name}()\` (line ${func.line})\n`;
          });
          content += '\n';
        }

        if (analysis.classes && analysis.classes.length > 0) {
          content += '**Classes:**\n';
          analysis.classes.forEach((cls: any) => {
            content += `- \`${cls.name}\` (line ${cls.line})\n`;
          });
          content += '\n';
        }

        if (analysis.imports && analysis.imports.length > 0) {
          content += '**Imports:**\n';
          analysis.imports.forEach((imp: any) => {
            content += `- \`${imp.module}\` (line ${imp.line})\n`;
          });
          content += '\n';
        }
      }
    });
  });

  return content;
}

function getFileIcon(extension: string): string {
  const iconMap: Record<string, string> = {
    '.js': '📄',
    '.ts': '📘',
    '.py': '🐍',
    '.java': '☕',
    '.go': '🐹',
    '.rs': '🦀',
    '.html': '🌐',
    '.css': '🎨',
    '.json': '📋',
    '.md': '📝',
    '.txt': '📄'
  };
  return iconMap[extension] || '📄';
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
