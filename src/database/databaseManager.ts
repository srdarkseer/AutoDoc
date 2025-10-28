import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs-extra';
import { 
  ProjectAnalysis, 
  Documentation, 
  DatabaseAnalysis, 
  DatabaseDocumentation 
} from '../types';

export class DatabaseManager {
  private db: sqlite3.Database | null = null;
  private dbPath: string;

  constructor(dbPath: string = 'database/autodoc.db') {
    this.dbPath = dbPath;
  }

  public async initialize(): Promise<void> {
    try {
      // Ensure database directory exists
      await fs.ensureDir(path.dirname(this.dbPath));

      // Initialize database connection
      this.db = new sqlite3.Database(this.dbPath);

      // Create tables
      await this.createTables();
      
      console.log('✅ Database initialized successfully');
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const createAnalysesTable = `
      CREATE TABLE IF NOT EXISTS analyses (
        id TEXT PRIMARY KEY,
        project_path TEXT NOT NULL,
        analysis_data TEXT NOT NULL,
        timestamp TEXT NOT NULL
      )
    `;

    const createDocumentationsTable = `
      CREATE TABLE IF NOT EXISTS documentations (
        id TEXT PRIMARY KEY,
        analysis_id TEXT NOT NULL,
        documentation_data TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        FOREIGN KEY (analysis_id) REFERENCES analyses (id)
      )
    `;

    return new Promise((resolve, reject) => {
      this.db!.exec(createAnalysesTable, (err) => {
        if (err) {
          reject(err);
          return;
        }

        this.db!.exec(createDocumentationsTable, (err) => {
          if (err) {
            reject(err);
            return;
          }
          resolve();
        });
      });
    });
  }

  public async storeAnalysis(analysis: ProjectAnalysis): Promise<string> {
    if (!this.db) throw new Error('Database not initialized');

    const id = this.generateId();
    const analysisData = JSON.stringify(analysis);

    return new Promise((resolve, reject) => {
      const stmt = this.db!.prepare(`
        INSERT INTO analyses (id, project_path, analysis_data, timestamp)
        VALUES (?, ?, ?, ?)
      `);

      stmt.run([id, analysis.projectPath, analysisData, analysis.timestamp], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(id);
        }
      });

      stmt.finalize();
    });
  }

  public async getAnalysis(id: string): Promise<ProjectAnalysis | null> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      this.db!.get(
        'SELECT analysis_data FROM analyses WHERE id = ?',
        [id],
        (err, row: any) => {
          if (err) {
            reject(err);
          } else if (row) {
            try {
              const analysis = JSON.parse(row.analysis_data);
              resolve(analysis);
            } catch (parseError) {
              reject(parseError);
            }
          } else {
            resolve(null);
          }
        }
      );
    });
  }

  public async getAllAnalyses(): Promise<DatabaseAnalysis[]> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      this.db!.all(
        'SELECT * FROM analyses ORDER BY timestamp DESC',
        (err, rows: any[]) => {
          if (err) {
            reject(err);
          } else {
            const analyses = rows.map(row => ({
              id: row.id,
              projectPath: row.project_path,
              analysis: JSON.parse(row.analysis_data),
              timestamp: row.timestamp
            }));
            resolve(analyses);
          }
        }
      );
    });
  }

  public async storeDocumentation(documentation: Documentation): Promise<string> {
    if (!this.db) throw new Error('Database not initialized');

    const id = this.generateId();
    const documentationData = JSON.stringify(documentation);

    return new Promise((resolve, reject) => {
      const stmt = this.db!.prepare(`
        INSERT INTO documentations (id, analysis_id, documentation_data, timestamp)
        VALUES (?, ?, ?, ?)
      `);

      stmt.run([id, documentation.analysisId, documentationData, documentation.timestamp], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(id);
        }
      });

      stmt.finalize();
    });
  }

  public async getDocumentation(id: string): Promise<Documentation | null> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      this.db!.get(
        'SELECT documentation_data FROM documentations WHERE id = ?',
        [id],
        (err, row: any) => {
          if (err) {
            reject(err);
          } else if (row) {
            try {
              const documentation = JSON.parse(row.documentation_data);
              resolve(documentation);
            } catch (parseError) {
              reject(parseError);
            }
          } else {
            resolve(null);
          }
        }
      );
    });
  }

  public async getAllDocumentations(): Promise<DatabaseDocumentation[]> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      this.db!.all(
        'SELECT * FROM documentations ORDER BY timestamp DESC',
        (err, rows: any[]) => {
          if (err) {
            reject(err);
          } else {
            const documentations = rows.map(row => ({
              id: row.id,
              analysisId: row.analysis_id,
              documentation: JSON.parse(row.documentation_data),
              timestamp: row.timestamp
            }));
            resolve(documentations);
          }
        }
      );
    });
  }

  public async close(): Promise<void> {
    if (this.db) {
      return new Promise((resolve) => {
        this.db!.close((err) => {
          if (err) {
            console.error('Error closing database:', err);
          }
          resolve();
        });
      });
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}
