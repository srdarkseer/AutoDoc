#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import path from 'path';
import fs from 'fs-extra';
import { analyzeProject } from '../src/analyzers/projectAnalyzer';
import { generateDocumentation } from '../src/generators/docGenerator';
import { AnalysisOptions, DocumentationOptions } from '../src/types';

const program = new Command();

program
  .name('autodoc')
  .description('Intelligent Code & API Documentation Generator')
  .version('1.0.0');

program
  .command('analyze')
  .description('Analyze a project and generate documentation')
  .argument('<project-path>', 'Path to the project to analyze')
  .option('-o, --output <path>', 'Output directory for generated documentation', './docs')
  .option('-t, --template <template>', 'Documentation template to use', 'default')
  .option('--include-tests', 'Include test files in analysis', false)
  .option('--include-comments', 'Include comments in analysis', true)
  .option('--max-file-size <size>', 'Maximum file size to analyze (in bytes)', '1048576')
  .option('--format <format>', 'Output format', 'markdown')
  .action(async (projectPath: string, options: any) => {
    const spinner = ora('Analyzing project...').start();
    
    try {
      // Validate project path
      if (!await fs.pathExists(projectPath)) {
        spinner.fail(`Project path does not exist: ${projectPath}`);
        process.exit(1);
      }

      // Prepare analysis options
      const analysisOptions: AnalysisOptions = {
        includeTests: options.includeTests,
        includeComments: options.includeComments,
        maxFileSize: parseInt(options.maxFileSize, 10),
        excludePatterns: options.includeTests ? [] : ['**/*.test.*', '**/*.spec.*', '**/test/**', '**/tests/**']
      };

      // Analyze project
      spinner.text = 'Analyzing project structure...';
      const analysis = await analyzeProject(projectPath, analysisOptions);

      // Generate documentation
      spinner.text = 'Generating documentation...';
      const docOptions: DocumentationOptions = {
        includeComments: options.includeComments,
        format: options.format as 'markdown' | 'html' | 'pdf'
      };

      const documentation = await generateDocumentation(analysis, options.template, docOptions);

      // Save documentation
      spinner.text = 'Saving documentation...';
      await fs.ensureDir(options.output);
      
      const outputPath = path.join(options.output, 'README.md');
      await fs.writeFile(outputPath, documentation.content, 'utf8');

      spinner.succeed(chalk.green('Documentation generated successfully!'));
      
      console.log(chalk.blue('\n📊 Analysis Summary:'));
      console.log(`   Files analyzed: ${analysis.statistics.totalFiles}`);
      console.log(`   Total size: ${formatBytes(analysis.statistics.totalSize)}`);
      console.log(`   Languages: ${Object.keys(analysis.statistics.languages).join(', ')}`);
      console.log(`   Functions: ${analysis.statistics.functions}`);
      console.log(`   Classes: ${analysis.statistics.classes}`);
      
      console.log(chalk.blue('\n📁 Output:'));
      console.log(`   Documentation saved to: ${outputPath}`);
      
    } catch (error) {
      spinner.fail(chalk.red(`Analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`));
      process.exit(1);
    }
  });

program
  .command('serve')
  .description('Start the AutoDoc server')
  .option('-p, --port <port>', 'Port to run the server on', '3000')
  .option('--host <host>', 'Host to bind the server to', 'localhost')
  .action(async (options: any) => {
    const spinner = ora('Starting AutoDoc server...').start();
    
    try {
      const AutoDocServer = (await import('../src/index')).default;
      const server = new AutoDocServer();
      
      spinner.succeed(chalk.green('AutoDoc server started!'));
      console.log(chalk.blue(`\n🌐 Server running at: http://${options.host}:${options.port}`));
      console.log(chalk.blue(`📚 API Documentation: http://${options.host}:${options.port}/api`));
      console.log(chalk.blue(`🔍 Health Check: http://${options.host}:${options.port}/health`));
      
      await server.start();
    } catch (error) {
      spinner.fail(chalk.red(`Failed to start server: ${error instanceof Error ? error.message : 'Unknown error'}`));
      process.exit(1);
    }
  });

program
  .command('init')
  .description('Initialize AutoDoc configuration for a project')
  .option('-c, --config <path>', 'Configuration file path', '.autodoc.json')
  .action(async (options: any) => {
    const spinner = ora('Initializing AutoDoc configuration...').start();
    
    try {
      const config = {
        version: '1.0.0',
        analysis: {
          includePatterns: [
            '**/*.js', '**/*.ts', '**/*.jsx', '**/*.tsx',
            '**/*.py', '**/*.java', '**/*.go', '**/*.rs'
          ],
          excludePatterns: [
            'node_modules/**', '.git/**', 'dist/**', 'build/**',
            'coverage/**', '*.min.js'
          ],
          maxFileSize: 1048576,
          includeTests: false,
          includeComments: true
        },
        output: {
          directory: './docs',
          format: 'markdown',
          template: 'default',
          includeDiagrams: true,
          includeExamples: true
        },
        server: {
          port: 3000,
          host: 'localhost'
        }
      };

      await fs.writeFile(options.config, JSON.stringify(config, null, 2));
      
      spinner.succeed(chalk.green('AutoDoc configuration initialized!'));
      console.log(chalk.blue(`\n📝 Configuration saved to: ${options.config}`));
      console.log(chalk.yellow('\nYou can now customize the configuration and run:'));
      console.log(chalk.yellow('  autodoc analyze .'));
      
    } catch (error) {
      spinner.fail(chalk.red(`Failed to initialize configuration: ${error instanceof Error ? error.message : 'Unknown error'}`));
      process.exit(1);
    }
  });

// Helper function
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error(chalk.red('Unhandled Rejection at:'), promise, chalk.red('reason:'), reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error(chalk.red('Uncaught Exception:'), error);
  process.exit(1);
});

program.parse();
