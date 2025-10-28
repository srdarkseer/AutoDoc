import { ProjectAnalyzer } from '../src/analyzers/projectAnalyzer';
import { CodeParser } from '../src/parsers/codeParser';
import { DatabaseManager } from '../src/database/databaseManager';

describe('AutoDoc Core Tests', () => {
  let projectAnalyzer: ProjectAnalyzer;
  let codeParser: CodeParser;
  let dbManager: DatabaseManager;

  beforeEach(() => {
    projectAnalyzer = new ProjectAnalyzer();
    codeParser = new CodeParser();
    dbManager = new DatabaseManager(':memory:'); // Use in-memory database for tests
  });

  describe('CodeParser', () => {
    test('should detect JavaScript language', () => {
      const language = codeParser.detectLanguage('test.js');
      expect(language).toBe('javascript');
    });

    test('should detect TypeScript language', () => {
      const language = codeParser.detectLanguage('test.ts');
      expect(language).toBe('typescript');
    });

    test('should detect Python language', () => {
      const language = codeParser.detectLanguage('test.py');
      expect(language).toBe('python');
    });
  });

  describe('DatabaseManager', () => {
    test('should initialize database', async () => {
      await expect(dbManager.initialize()).resolves.not.toThrow();
    });

    test('should store and retrieve analysis', async () => {
      await dbManager.initialize();
      
      const mockAnalysis = {
        projectPath: '/test/project',
        timestamp: new Date().toISOString(),
        options: {},
        structure: { root: '/test/project', directories: [], files: [], depth: 0, totalFiles: 0, totalDirectories: 0, maxDepth: 0 },
        files: [],
        dependencies: {},
        statistics: { totalFiles: 0, totalSize: 0, languages: {}, functions: 0, classes: 0, imports: 0, comments: 0 },
        metadata: {}
      };

      const id = await dbManager.storeAnalysis(mockAnalysis);
      expect(id).toBeDefined();

      const retrieved = await dbManager.getAnalysis(id);
      expect(retrieved).toEqual(mockAnalysis);
    });
  });
});
