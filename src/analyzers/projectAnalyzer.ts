import fs from 'fs-extra';
import path from 'path';
import { glob } from 'glob';
import { CodeParser } from '../parsers/codeParser';
import { DependencyAnalyzer } from './dependencyAnalyzer';
import { StructureAnalyzer } from './structureAnalyzer';
import { 
  ProjectAnalysis, 
  AnalysisOptions, 
  SourceFile, 
  ProjectStatistics, 
  ProjectMetadata 
} from '../types';

class ProjectAnalyzer {
  private codeParser: CodeParser;
  private dependencyAnalyzer: DependencyAnalyzer;
  private structureAnalyzer: StructureAnalyzer;

  constructor() {
    this.codeParser = new CodeParser();
    this.dependencyAnalyzer = new DependencyAnalyzer();
    this.structureAnalyzer = new StructureAnalyzer();
  }

  public async analyzeProject(projectPath: string, options: AnalysisOptions = {}): Promise<ProjectAnalysis> {
    try {
      console.log(`🔍 Analyzing project: ${projectPath}`);
      
      // Validate project path
      if (!await fs.pathExists(projectPath)) {
        throw new Error(`Project path does not exist: ${projectPath}`);
      }

      const stats = await fs.stat(projectPath);
      if (!stats.isDirectory()) {
        throw new Error(`Project path must be a directory: ${projectPath}`);
      }

      // Initialize analysis result
      const analysis: ProjectAnalysis = {
        projectPath,
        timestamp: new Date().toISOString(),
        options,
        structure: {
          root: projectPath,
          directories: [],
          files: [],
          depth: 0,
          totalFiles: 0,
          totalDirectories: 0,
          maxDepth: 0
        },
        files: [],
        dependencies: {},
        statistics: {
          totalFiles: 0,
          totalSize: 0,
          languages: {},
          functions: 0,
          classes: 0,
          imports: 0,
          comments: 0
        },
        metadata: {
          hasGit: false
        }
      };

      // Analyze project structure
      console.log('📁 Analyzing project structure...');
      analysis.structure = await this.structureAnalyzer.analyze(projectPath);

      // Find and analyze source files
      console.log('📄 Finding source files...');
      const sourceFiles: SourceFile[] = await this.findSourceFiles(projectPath, options);
      analysis.files = sourceFiles;

      // Parse and analyze each file
      console.log('🔍 Parsing source files...');
      for (const file of sourceFiles) {
        try {
          const fileAnalysis = await this.codeParser.parseFile(file.path);
          file.analysis = fileAnalysis;
        } catch (error) {
          console.warn(`⚠️  Failed to parse ${file.path}: ${error instanceof Error ? error.message : 'Unknown error'}`);
          file.analysis = { 
            language: file.language,
            content: '',
            lines: 0,
            size: 0,
            error: error instanceof Error ? error.message : 'Unknown error'
          };
        }
      }

      // Analyze dependencies
      console.log('🔗 Analyzing dependencies...');
      analysis.dependencies = await this.dependencyAnalyzer.analyze(projectPath);

      // Calculate statistics
      console.log('📊 Calculating statistics...');
      analysis.statistics = this.calculateStatistics(analysis);

      // Extract metadata
      const metadata = await this.extractMetadata(projectPath);
      analysis.metadata = metadata;

      console.log('✅ Project analysis completed');
      return analysis;

    } catch (error) {
      console.error('❌ Project analysis failed:', error);
      throw error;
    }
  }

  private async findSourceFiles(projectPath: string, options: AnalysisOptions = {}): Promise<SourceFile[]> {
    const {
      includePatterns = [
        '**/*.js', '**/*.ts', '**/*.jsx', '**/*.tsx', 
        '**/*.py', '**/*.java', '**/*.go', '**/*.rs',
        '**/*.cpp', '**/*.c', '**/*.cs', '**/*.php',
        '**/*.rb', '**/*.swift', '**/*.kt'
      ],
      excludePatterns = [
        'node_modules/**', '.git/**', 'dist/**', 
        'build/**', 'coverage/**', '*.min.js'
      ],
      maxFileSize = 1024 * 1024 // 1MB
    } = options;

    const files: SourceFile[] = [];
    
    for (const pattern of includePatterns) {
      try {
        const matches = await glob(pattern, {
          cwd: projectPath,
          ignore: excludePatterns,
          absolute: true
        });

        for (const filePath of matches) {
          try {
            const stats = await fs.stat(filePath);
            if (stats.size <= maxFileSize) {
              const relativePath = path.relative(projectPath, filePath);
              files.push({
                path: filePath,
                relativePath,
                size: stats.size,
                extension: path.extname(filePath),
                language: this.detectLanguage(filePath)
              });
            }
          } catch (error) {
            console.warn(`⚠️  Could not stat file ${filePath}: ${error instanceof Error ? error.message : 'Unknown error'}`);
          }
        }
      } catch (error) {
        console.warn(`⚠️  Could not process pattern ${pattern}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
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
      '.htm': 'html',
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
      '.cfg': 'config',
      '.conf': 'config',
      '.env': 'environment',
      '.md': 'markdown',
      '.txt': 'text',
      '.rtf': 'text',
      '.csv': 'csv',
      '.tsv': 'csv',
      '.sql': 'sql',
      '.graphql': 'graphql',
      '.gql': 'graphql',
      '.proto': 'protobuf',
      '.thrift': 'thrift',
      '.avro': 'avro',
      '.parquet': 'parquet'
    };
    return languageMap[ext] || 'unknown';
  }

  private calculateStatistics(analysis: ProjectAnalysis): ProjectStatistics {
    const stats: ProjectStatistics = {
      totalFiles: analysis.files.length,
      totalSize: 0,
      languages: {},
      functions: 0,
      classes: 0,
      imports: 0,
      comments: 0
    };

    analysis.files.forEach(file => {
      stats.totalSize += file.size;
      
      // Count by language
      const language = file.language || 'unknown';
      if (!stats.languages[language]) {
        stats.languages[language] = 0;
      }
      stats.languages[language]++;

      // Count code elements if analysis is available
      if (file.analysis && !file.analysis.error) {
        stats.functions += file.analysis.functions?.length || 0;
        stats.classes += file.analysis.classes?.length || 0;
        stats.imports += file.analysis.imports?.length || 0;
        stats.comments += file.analysis.comments?.length || 0;
        
        // TypeScript-specific counts
        if (file.analysis.interfaces) {
          stats.interfaces = (stats.interfaces || 0) + file.analysis.interfaces.length;
        }
        if (file.analysis.types) {
          stats.types = (stats.types || 0) + file.analysis.types.length;
        }
        
        // Go-specific counts
        if (file.analysis.structs) {
          stats.structs = (stats.structs || 0) + file.analysis.structs.length;
        }
        
        // Rust-specific counts
        if (file.analysis.enums) {
          stats.enums = (stats.enums || 0) + file.analysis.enums.length;
        }
      }
    });

    return stats;
  }

  private async extractMetadata(projectPath: string): Promise<ProjectMetadata> {
    const metadata: ProjectMetadata = {
      hasGit: false
    };

    // Check for package.json
    const packageJsonPath = path.join(projectPath, 'package.json');
    if (await fs.pathExists(packageJsonPath)) {
      try {
        const packageJson = await fs.readJson(packageJsonPath);
        if (packageJson) {
          metadata.package = {
            name: packageJson.name || '',
            version: packageJson.version || '',
            description: packageJson.description || '',
            dependencies: packageJson.dependencies || {},
            devDependencies: packageJson.devDependencies || {}
          };
          
          // Extract additional metadata
          metadata.license = packageJson.license;
          metadata.repository = packageJson.repository?.url || packageJson.repository;
          metadata.homepage = packageJson.homepage;
          metadata.bugs = packageJson.bugs?.url || packageJson.bugs;
          metadata.keywords = packageJson.keywords;
        }
      } catch (error) {
        console.warn('⚠️  Could not parse package.json:', error instanceof Error ? error.message : 'Unknown error');
      }
    }

    // Check for README
    const readmePath = path.join(projectPath, 'README.md');
    if (await fs.pathExists(readmePath)) {
      try {
        const readme = await fs.readFile(readmePath, 'utf8');
        metadata.readme = readme.substring(0, 500); // First 500 chars
      } catch (error) {
        console.warn('⚠️  Could not read README.md:', error instanceof Error ? error.message : 'Unknown error');
      }
    }

    // Check for git repository
    const gitPath = path.join(projectPath, '.git');
    if (await fs.pathExists(gitPath)) {
      metadata.hasGit = true;
    }

    return metadata;
  }
}

// Export singleton instance
const projectAnalyzer = new ProjectAnalyzer();
export const analyzeProject = projectAnalyzer.analyzeProject.bind(projectAnalyzer);
