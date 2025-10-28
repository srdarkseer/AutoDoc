import fs from 'fs-extra';
import path from 'path';
import { ProjectStructure, DirectoryInfo, FileInfo, DirectoryType, FileType } from '../types';

export class StructureAnalyzer {
  public async analyze(projectPath: string): Promise<ProjectStructure> {
    const structure: ProjectStructure = {
      root: projectPath,
      directories: [],
      files: [],
      depth: 0,
      totalFiles: 0,
      totalDirectories: 0,
      maxDepth: 0
    };

    await this.analyzeDirectory(projectPath, structure, 0);
    return structure;
  }

  private async analyzeDirectory(dirPath: string, structure: ProjectStructure, depth: number): Promise<void> {
    try {
      const items = await fs.readdir(dirPath);
      
      for (const item of items) {
        const itemPath = path.join(dirPath, item);
        const relativePath = path.relative(structure.root, itemPath);
        
        if (this.shouldIgnore(item, relativePath)) {
          continue;
        }

        const stats = await fs.stat(itemPath);
        
        if (stats.isDirectory()) {
          structure.totalDirectories++;
          structure.maxDepth = Math.max(structure.maxDepth, depth + 1);
          
          const directoryInfo: DirectoryInfo = {
            name: item,
            path: itemPath,
            relativePath,
            depth: depth + 1,
            type: this.getDirectoryType(item),
            children: []
          };

          structure.directories.push(directoryInfo);
          await this.analyzeDirectory(itemPath, structure, depth + 1);
        } else {
          structure.totalFiles++;
          
          const fileInfo: FileInfo = {
            name: item,
            path: itemPath,
            relativePath,
            depth: depth + 1,
            size: stats.size,
            extension: path.extname(item),
            language: this.detectLanguage(item),
            type: this.getFileType(item)
          };

          structure.files.push(fileInfo);
        }
      }
    } catch (error) {
      console.warn(`⚠️  Could not analyze directory ${dirPath}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private shouldIgnore(name: string, relativePath: string): boolean {
    const ignorePatterns = [
      'node_modules', '.git', '.vscode', '.idea', 'dist', 'build', 
      'coverage', '.nyc_output', 'logs', '*.log', '.DS_Store', 'Thumbs.db'
    ];

    return ignorePatterns.some(pattern => {
      if (pattern.includes('*')) {
        const regex = new RegExp(pattern.replace(/\*/g, '.*'));
        return regex.test(name);
      }
      return name === pattern || relativePath.includes(pattern);
    });
  }

  private getDirectoryType(name: string): DirectoryType {
    const typeMap: Record<string, DirectoryType> = {
      'src': 'source', 'lib': 'library', 'test': 'test', 'tests': 'test',
      'docs': 'documentation', 'assets': 'assets', 'public': 'public',
      'config': 'configuration', 'scripts': 'scripts', 'bin': 'binaries',
      'components': 'components', 'pages': 'pages', 'api': 'api',
      'client': 'client', 'server': 'server', 'frontend': 'frontend',
      'backend': 'backend', 'build': 'build', 'dist': 'distribution'
    };
    return typeMap[name.toLowerCase()] || 'general';
  }

  private getFileType(name: string): FileType {
    const ext = path.extname(name).toLowerCase();
    const typeMap: Record<string, FileType> = {
      '.js': 'javascript', '.ts': 'typescript', '.py': 'python',
      '.java': 'java', '.go': 'go', '.rs': 'rust', '.cpp': 'cpp',
      '.html': 'html', '.css': 'css', '.json': 'json', '.md': 'markdown'
    };
    return typeMap[ext] || 'unknown';
  }

  private detectLanguage(name: string): string {
    const ext = path.extname(name).toLowerCase();
    const languageMap: Record<string, string> = {
      '.js': 'javascript', '.ts': 'typescript', '.py': 'python',
      '.java': 'java', '.go': 'go', '.rs': 'rust', '.cpp': 'cpp',
      '.html': 'html', '.css': 'css', '.json': 'json', '.md': 'markdown'
    };
    return languageMap[ext] || 'unknown';
  }
}
