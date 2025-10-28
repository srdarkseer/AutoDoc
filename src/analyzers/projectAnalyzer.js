const fs = require('fs-extra');
const path = require('path');
const glob = require('glob');
const { CodeParser } = require('../parsers/codeParser');
const { DependencyAnalyzer } = require('./dependencyAnalyzer');
const { StructureAnalyzer } = require('./structureAnalyzer');

class ProjectAnalyzer {
  constructor() {
    this.codeParser = new CodeParser();
    this.dependencyAnalyzer = new DependencyAnalyzer();
    this.structureAnalyzer = new StructureAnalyzer();
  }

  async analyzeProject(projectPath, options = {}) {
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
      const analysis = {
        projectPath,
        timestamp: new Date().toISOString(),
        options,
        structure: {},
        files: [],
        dependencies: {},
        statistics: {},
        metadata: {}
      };

      // Analyze project structure
      console.log('📁 Analyzing project structure...');
      analysis.structure = await this.structureAnalyzer.analyze(projectPath);

      // Find and analyze source files
      console.log('📄 Finding source files...');
      const sourceFiles = await this.findSourceFiles(projectPath, options);
      analysis.files = sourceFiles;

      // Parse and analyze each file
      console.log('🔍 Parsing source files...');
      for (const file of sourceFiles) {
        try {
          const fileAnalysis = await this.codeParser.parseFile(file.path);
          file.analysis = fileAnalysis;
        } catch (error) {
          console.warn(`⚠️  Failed to parse ${file.path}: ${error.message}`);
          file.analysis = { error: error.message };
        }
      }

      // Analyze dependencies
      console.log('🔗 Analyzing dependencies...');
      analysis.dependencies = await this.dependencyAnalyzer.analyze(projectPath);

      // Calculate statistics
      console.log('📊 Calculating statistics...');
      analysis.statistics = this.calculateStatistics(analysis);

      // Extract metadata
      analysis.metadata = await this.extractMetadata(projectPath);

      console.log('✅ Project analysis completed');
      return analysis;

    } catch (error) {
      console.error('❌ Project analysis failed:', error);
      throw error;
    }
  }

  async findSourceFiles(projectPath, options = {}) {
    const {
      includePatterns = ['**/*.js', '**/*.ts', '**/*.jsx', '**/*.tsx', '**/*.py', '**/*.java', '**/*.go', '**/*.rs'],
      excludePatterns = ['node_modules/**', '.git/**', 'dist/**', 'build/**', 'coverage/**'],
      maxFileSize = 1024 * 1024 // 1MB
    } = options;

    const files = [];
    
    for (const pattern of includePatterns) {
      const matches = glob.sync(pattern, {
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
          console.warn(`⚠️  Could not stat file ${filePath}: ${error.message}`);
        }
      }
    }

    return files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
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
      '.rs': 'rust',
      '.cpp': 'cpp',
      '.c': 'c',
      '.cs': 'csharp',
      '.php': 'php',
      '.rb': 'ruby',
      '.swift': 'swift',
      '.kt': 'kotlin'
    };
    return languageMap[ext] || 'unknown';
  }

  calculateStatistics(analysis) {
    const stats = {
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
      if (!stats.languages[file.language]) {
        stats.languages[file.language] = 0;
      }
      stats.languages[file.language]++;

      // Count code elements if analysis is available
      if (file.analysis && !file.analysis.error) {
        stats.functions += file.analysis.functions?.length || 0;
        stats.classes += file.analysis.classes?.length || 0;
        stats.imports += file.analysis.imports?.length || 0;
        stats.comments += file.analysis.comments?.length || 0;
      }
    });

    return stats;
  }

  async extractMetadata(projectPath) {
    const metadata = {};

    // Check for package.json
    const packageJsonPath = path.join(projectPath, 'package.json');
    if (await fs.pathExists(packageJsonPath)) {
      try {
        const packageJson = await fs.readJson(packageJsonPath);
        metadata.package = {
          name: packageJson.name,
          version: packageJson.version,
          description: packageJson.description,
          dependencies: packageJson.dependencies || {},
          devDependencies: packageJson.devDependencies || {}
        };
      } catch (error) {
        console.warn('⚠️  Could not parse package.json:', error.message);
      }
    }

    // Check for README
    const readmePath = path.join(projectPath, 'README.md');
    if (await fs.pathExists(readmePath)) {
      try {
        const readme = await fs.readFile(readmePath, 'utf8');
        metadata.readme = readme.substring(0, 500); // First 500 chars
      } catch (error) {
        console.warn('⚠️  Could not read README.md:', error.message);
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
module.exports = { analyzeProject: projectAnalyzer.analyzeProject.bind(projectAnalyzer) };
