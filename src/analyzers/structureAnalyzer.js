const fs = require('fs-extra');
const path = require('path');

class StructureAnalyzer {
  async analyze(projectPath) {
    const structure = {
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

  async analyzeDirectory(dirPath, structure, depth) {
    try {
      const items = await fs.readdir(dirPath);
      
      for (const item of items) {
        const itemPath = path.join(dirPath, item);
        const relativePath = path.relative(structure.root, itemPath);
        
        // Skip hidden files and common ignore patterns
        if (this.shouldIgnore(item, relativePath)) {
          continue;
        }

        const stats = await fs.stat(itemPath);
        
        if (stats.isDirectory()) {
          structure.totalDirectories++;
          structure.maxDepth = Math.max(structure.maxDepth, depth + 1);
          
          const directoryInfo = {
            name: item,
            path: itemPath,
            relativePath,
            depth: depth + 1,
            type: this.getDirectoryType(item),
            children: []
          };

          structure.directories.push(directoryInfo);
          
          // Recursively analyze subdirectories
          await this.analyzeDirectory(itemPath, structure, depth + 1);
        } else {
          structure.totalFiles++;
          
          const fileInfo = {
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
      console.warn(`⚠️  Could not analyze directory ${dirPath}: ${error.message}`);
    }
  }

  shouldIgnore(name, relativePath) {
    const ignorePatterns = [
      'node_modules',
      '.git',
      '.vscode',
      '.idea',
      'dist',
      'build',
      'coverage',
      '.nyc_output',
      'logs',
      '*.log',
      '.DS_Store',
      'Thumbs.db'
    ];

    return ignorePatterns.some(pattern => {
      if (pattern.includes('*')) {
        const regex = new RegExp(pattern.replace(/\*/g, '.*'));
        return regex.test(name);
      }
      return name === pattern || relativePath.includes(pattern);
    });
  }

  getDirectoryType(name) {
    const typeMap = {
      'src': 'source',
      'lib': 'library',
      'test': 'test',
      'tests': 'test',
      'spec': 'test',
      'docs': 'documentation',
      'doc': 'documentation',
      'assets': 'assets',
      'public': 'public',
      'static': 'static',
      'config': 'configuration',
      'scripts': 'scripts',
      'bin': 'binaries',
      'utils': 'utilities',
      'helpers': 'helpers',
      'components': 'components',
      'pages': 'pages',
      'views': 'views',
      'controllers': 'controllers',
      'models': 'models',
      'services': 'services',
      'middleware': 'middleware',
      'routes': 'routes',
      'api': 'api',
      'client': 'client',
      'server': 'server',
      'frontend': 'frontend',
      'backend': 'backend',
      'mobile': 'mobile',
      'ios': 'ios',
      'android': 'android',
      'web': 'web',
      'desktop': 'desktop',
      'cli': 'cli',
      'tools': 'tools',
      'build': 'build',
      'dist': 'distribution',
      'release': 'release',
      'deploy': 'deployment',
      'docker': 'docker',
      'k8s': 'kubernetes',
      'terraform': 'terraform',
      'ansible': 'ansible',
      'vagrant': 'vagrant',
      'migrations': 'migrations',
      'seeds': 'seeds',
      'fixtures': 'fixtures',
      'mocks': 'mocks',
      'stubs': 'stubs',
      'types': 'types',
      'interfaces': 'interfaces',
      'enums': 'enums',
      'constants': 'constants',
      'configs': 'configurations',
      'settings': 'settings',
      'env': 'environment',
      'environments': 'environments',
      'locales': 'locales',
      'i18n': 'internationalization',
      'translations': 'translations',
      'themes': 'themes',
      'styles': 'styles',
      'css': 'styles',
      'scss': 'styles',
      'sass': 'styles',
      'less': 'styles',
      'stylus': 'styles',
      'images': 'images',
      'img': 'images',
      'icons': 'icons',
      'fonts': 'fonts',
      'media': 'media',
      'videos': 'videos',
      'audio': 'audio',
      'files': 'files',
      'uploads': 'uploads',
      'downloads': 'downloads',
      'temp': 'temporary',
      'tmp': 'temporary',
      'cache': 'cache',
      'caches': 'cache',
      'storage': 'storage',
      'data': 'data',
      'database': 'database',
      'db': 'database',
      'migrations': 'migrations',
      'seeds': 'seeds',
      'fixtures': 'fixtures',
      'samples': 'samples',
      'examples': 'examples',
      'demos': 'demos',
      'playground': 'playground',
      'sandbox': 'sandbox',
      'experiments': 'experiments',
      'research': 'research',
      'prototypes': 'prototypes',
      'proof-of-concept': 'proof-of-concept',
      'poc': 'proof-of-concept'
    };

    return typeMap[name.toLowerCase()] || 'general';
  }

  getFileType(name) {
    const ext = path.extname(name).toLowerCase();
    const typeMap = {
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
      '.parquet': 'parquet',
      '.h5': 'hdf5',
      '.hdf5': 'hdf5',
      '.nc': 'netcdf',
      '.netcdf': 'netcdf',
      '.fits': 'fits',
      '.dcm': 'dicom',
      '.dicom': 'dicom',
      '.nii': 'nifti',
      '.nifti': 'nifti',
      '.img': 'image',
      '.jpg': 'image',
      '.jpeg': 'image',
      '.png': 'image',
      '.gif': 'image',
      '.bmp': 'image',
      '.svg': 'image',
      '.webp': 'image',
      '.ico': 'image',
      '.tiff': 'image',
      '.tif': 'image',
      '.psd': 'image',
      '.ai': 'image',
      '.eps': 'image',
      '.pdf': 'pdf',
      '.doc': 'document',
      '.docx': 'document',
      '.xls': 'spreadsheet',
      '.xlsx': 'spreadsheet',
      '.ppt': 'presentation',
      '.pptx': 'presentation',
      '.odt': 'document',
      '.ods': 'spreadsheet',
      '.odp': 'presentation',
      '.mp3': 'audio',
      '.wav': 'audio',
      '.flac': 'audio',
      '.aac': 'audio',
      '.ogg': 'audio',
      '.mp4': 'video',
      '.avi': 'video',
      '.mov': 'video',
      '.wmv': 'video',
      '.flv': 'video',
      '.webm': 'video',
      '.mkv': 'video',
      '.zip': 'archive',
      '.rar': 'archive',
      '.7z': 'archive',
      '.tar': 'archive',
      '.gz': 'archive',
      '.bz2': 'archive',
      '.xz': 'archive',
      '.exe': 'executable',
      '.msi': 'executable',
      '.dmg': 'executable',
      '.pkg': 'executable',
      '.deb': 'executable',
      '.rpm': 'executable',
      '.apk': 'executable',
      '.ipa': 'executable',
      '.so': 'library',
      '.dll': 'library',
      '.dylib': 'library',
      '.a': 'library',
      '.lib': 'library'
    };

    return typeMap[ext] || 'unknown';
  }

  detectLanguage(name) {
    const ext = path.extname(name).toLowerCase();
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
}

module.exports = { StructureAnalyzer };
