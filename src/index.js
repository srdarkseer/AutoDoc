const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const { analyzeProject } = require('./analyzers/projectAnalyzer');
const { generateDocumentation } = require('./generators/docGenerator');
const { DatabaseManager } = require('./database/databaseManager');

class AutoDocServer {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3000;
    this.db = new DatabaseManager();
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static('output'));
    
    // Configure multer for file uploads
    const storage = multer.diskStorage({
      destination: (req, file, cb) => {
        const uploadDir = 'uploads';
        fs.ensureDirSync(uploadDir);
        cb(null, uploadDir);
      },
      filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
      }
    });
    
    this.upload = multer({ storage });
  }

  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({ status: 'OK', timestamp: new Date().toISOString() });
    });

    // Analyze project endpoint
    this.app.post('/api/analyze', this.upload.single('project'), async (req, res) => {
      try {
        const { projectPath, options = {} } = req.body;
        const filePath = req.file ? req.file.path : projectPath;
        
        console.log('Analyzing project:', filePath);
        const analysis = await analyzeProject(filePath, options);
        
        // Store analysis in database
        const analysisId = await this.db.storeAnalysis(analysis);
        
        res.json({
          success: true,
          analysisId,
          data: analysis
        });
      } catch (error) {
        console.error('Analysis error:', error);
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Generate documentation endpoint
    this.app.post('/api/generate-docs', async (req, res) => {
      try {
        const { analysisId, template = 'default', options = {} } = req.body;
        
        const analysis = await this.db.getAnalysis(analysisId);
        if (!analysis) {
          return res.status(404).json({
            success: false,
            error: 'Analysis not found'
          });
        }

        const documentation = await generateDocumentation(analysis, template, options);
        const docId = await this.db.storeDocumentation(documentation);
        
        res.json({
          success: true,
          docId,
          data: documentation
        });
      } catch (error) {
        console.error('Documentation generation error:', error);
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Get analysis history
    this.app.get('/api/analyses', async (req, res) => {
      try {
        const analyses = await this.db.getAllAnalyses();
        res.json({
          success: true,
          data: analyses
        });
      } catch (error) {
        console.error('Error fetching analyses:', error);
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Get documentation by ID
    this.app.get('/api/docs/:id', async (req, res) => {
      try {
        const { id } = req.params;
        const documentation = await this.db.getDocumentation(id);
        
        if (!documentation) {
          return res.status(404).json({
            success: false,
            error: 'Documentation not found'
          });
        }

        res.json({
          success: true,
          data: documentation
        });
      } catch (error) {
        console.error('Error fetching documentation:', error);
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });
  }

  async start() {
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
  server.start();
}

module.exports = AutoDocServer;
