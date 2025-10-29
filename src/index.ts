import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import multer, { Multer } from 'multer';
import fs from 'fs-extra';
import { analyzeProject } from './analyzers/projectAnalyzer';
import { generateDocumentation } from './generators/docGenerator';
import { DatabaseManager } from './database/databaseManager';
import { 
  ApiResponse, 
  AnalysisResponse, 
  DocumentationResponse,
  ProjectAnalysis,
  Documentation,
  AnalysisOptions,
  DocumentationOptions
} from './types';

class AutoDocServer {
  private app: express.Application;
  private port: number;
  private db: DatabaseManager;
  private upload!: Multer;

  constructor() {
    this.app = express();
    this.port = parseInt(process.env['PORT'] || '3000', 10);
    this.db = new DatabaseManager();
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static('output'));
    
    // Configure multer for file uploads
    const storage = multer.diskStorage({
      destination: (_req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
        const uploadDir = 'uploads';
        fs.ensureDirSync(uploadDir);
        cb(null, uploadDir);
      },
      filename: (_req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
        cb(null, Date.now() + '-' + file.originalname);
      }
    });
    
    this.upload = multer({ storage });
  }

  private setupRoutes(): void {
    // Health check
    this.app.get('/health', (_req: Request, res: Response) => {
      res.json({ status: 'OK', timestamp: new Date().toISOString() });
    });

    // Analyze project endpoint
    this.app.post('/api/analyze', this.upload.single('project'), async (req: Request, res: Response) => {
      try {
        const { projectPath, options = {} }: { projectPath?: string; options?: AnalysisOptions } = req.body;
        const filePath = req.file ? req.file.path : projectPath;
        
        if (!filePath) {
          return res.status(400).json({
            success: false,
            error: 'Project path is required'
          });
        }

        console.log('Analyzing project:', filePath);
        const analysis: ProjectAnalysis = await analyzeProject(filePath, options);
        
        // Store analysis in database
        const analysisId: string = await this.db.storeAnalysis(analysis);
        
        const response: AnalysisResponse = {
          success: true,
          analysisId,
          data: analysis
        };
        
        return res.json(response);
      } catch (error) {
        console.error('Analysis error:', error);
        const response: ApiResponse = {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error occurred'
        };
        return res.status(500).json(response);
      }
    });

    // Generate documentation endpoint
    this.app.post('/api/generate-docs', async (req: Request, res: Response) => {
      try {
        const { 
          analysisId, 
          template = 'default', 
          options = {} 
        }: { 
          analysisId: string; 
          template?: string; 
          options?: DocumentationOptions 
        } = req.body;
        
        if (!analysisId) {
          return res.status(400).json({
            success: false,
            error: 'Analysis ID is required'
          });
        }

        const analysis = await this.db.getAnalysis(analysisId);
        if (!analysis) {
          return res.status(404).json({
            success: false,
            error: 'Analysis not found'
          });
        }

        const documentation: Documentation = await generateDocumentation(analysis, template, options);
        const docId: string = await this.db.storeDocumentation(documentation);
        
        const response: DocumentationResponse = {
          success: true,
          docId,
          data: documentation
        };
        
        return res.json(response);
      } catch (error) {
        console.error('Documentation generation error:', error);
        const response: ApiResponse = {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error occurred'
        };
        return res.status(500).json(response);
      }
    });

    // Get analysis history
    this.app.get('/api/analyses', async (_req: Request, res: Response) => {
      try {
        const analyses = await this.db.getAllAnalyses();
        const response: ApiResponse = {
          success: true,
          data: analyses
        };
        return res.json(response);
      } catch (error) {
        console.error('Error fetching analyses:', error);
        const response: ApiResponse = {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error occurred'
        };
        return res.status(500).json(response);
      }
    });

    // Get documentation by ID
    this.app.get('/api/docs/:id', async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        if (!id) {
          return res.status(400).json({
            success: false,
            error: 'Documentation ID is required'
          });
        }
        
        const documentation = await this.db.getDocumentation(id);
        
        if (!documentation) {
          return res.status(404).json({
            success: false,
            error: 'Documentation not found'
          });
        }

        const response: ApiResponse = {
          success: true,
          data: documentation
        };
        
        return res.json(response);
      } catch (error) {
        console.error('Error fetching documentation:', error);
        const response: ApiResponse = {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error occurred'
        };
        return res.status(500).json(response);
      }
    });

    // Error handling middleware
    this.app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
      console.error('Unhandled error:', error);
      const response: ApiResponse = {
        success: false,
        error: error.message || 'Internal server error'
      };
      res.status(500).json(response);
    });

    // 404 handler
    this.app.use((_req: Request, res: Response) => {
      const response: ApiResponse = {
        success: false,
        error: 'Route not found'
      };
      res.status(404).json(response);
    });
  }

  public async start(): Promise<void> {
    try {
      await this.db.initialize();
      this.app.listen(this.port, () => {
        console.log(`🚀 AutoDoc server running on port ${this.port}`);
        console.log(`📚 API Documentation: http://localhost:${this.port}/api`);
        console.log(`🔍 Health Check: http://localhost:${this.port}/health`);
      });
    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  }
}

// Start server if this file is run directly
if (require.main === module) {
  const server = new AutoDocServer();
  server.start().catch((error) => {
    console.error('Failed to start AutoDoc server:', error);
    process.exit(1);
  });
}

export default AutoDocServer;
