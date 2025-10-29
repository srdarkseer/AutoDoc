import fs from 'fs-extra';
import path from 'path';
import { 
  Dependencies, 
  NodeDependencies, 
  PythonDependencies, 
  JavaDependencies, 
  GoDependencies, 
  RustDependencies,
  DependencyInfo 
} from '../types';

export class DependencyAnalyzer {
  public async analyze(projectPath: string): Promise<Dependencies> {
    const dependencies: Dependencies = {
      node: await this.analyzeNodeDependencies(projectPath),
      python: await this.analyzePythonDependencies(projectPath),
      java: await this.analyzeJavaDependencies(projectPath),
      go: await this.analyzeGoDependencies(projectPath),
      rust: await this.analyzeRustDependencies(projectPath)
    };

    return dependencies;
  }

  private async analyzeNodeDependencies(projectPath: string): Promise<NodeDependencies> {
    const packageJsonPath = path.join(projectPath, 'package.json');
    const packageLockPath = path.join(projectPath, 'package-lock.json');
    const yarnLockPath = path.join(projectPath, 'yarn.lock');
    const pnpmLockPath = path.join(projectPath, 'pnpm-lock.yaml');

    const nodeDeps: NodeDependencies = {
      hasPackageJson: false,
      dependencies: {},
      devDependencies: {},
      scripts: {},
      engines: {},
      hasLockFile: false
    };

    try {
      if (await fs.pathExists(packageJsonPath)) {
        const packageJson = await fs.readJson(packageJsonPath);
        nodeDeps.hasPackageJson = true;
        nodeDeps.dependencies = packageJson.dependencies || {};
        nodeDeps.devDependencies = packageJson.devDependencies || {};
        nodeDeps.scripts = packageJson.scripts || {};
        nodeDeps.engines = packageJson.engines || {};
      }

      if (await fs.pathExists(packageLockPath)) {
        nodeDeps.hasLockFile = true;
        nodeDeps.lockFileType = 'npm';
      } else if (await fs.pathExists(yarnLockPath)) {
        nodeDeps.hasLockFile = true;
        nodeDeps.lockFileType = 'yarn';
      } else if (await fs.pathExists(pnpmLockPath)) {
        nodeDeps.hasLockFile = true;
        nodeDeps.lockFileType = 'pnpm';
      }
    } catch (error) {
      console.warn('⚠️  Could not analyze Node.js dependencies:', error instanceof Error ? error.message : 'Unknown error');
    }

    return nodeDeps;
  }

  private async analyzePythonDependencies(projectPath: string): Promise<PythonDependencies> {
    const requirementsPath = path.join(projectPath, 'requirements.txt');
    const requirementsDevPath = path.join(projectPath, 'requirements-dev.txt');
    const pyProjectPath = path.join(projectPath, 'pyproject.toml');
    const setupPyPath = path.join(projectPath, 'setup.py');
    const poetryLockPath = path.join(projectPath, 'poetry.lock');

    const pythonDeps: PythonDependencies = {
      hasRequirements: false,
      hasPyProject: false,
      hasSetupPy: false,
      dependencies: [],
      devDependencies: []
    };

    try {
      if (await fs.pathExists(requirementsPath)) {
        const requirements = await fs.readFile(requirementsPath, 'utf8');
        pythonDeps.hasRequirements = true;
        pythonDeps.dependencies = this.parseRequirements(requirements);
      }

      if (await fs.pathExists(requirementsDevPath)) {
        const requirementsDev = await fs.readFile(requirementsDevPath, 'utf8');
        pythonDeps.devDependencies = this.parseRequirements(requirementsDev);
      }

      if (await fs.pathExists(pyProjectPath)) {
        pythonDeps.hasPyProject = true;
        // TODO: Parse pyproject.toml
      }

      if (await fs.pathExists(setupPyPath)) {
        pythonDeps.hasSetupPy = true;
        // TODO: Parse setup.py
      }

      if (await fs.pathExists(poetryLockPath)) {
        // TODO: Parse poetry.lock
      }
    } catch (error) {
      console.warn('⚠️  Could not analyze Python dependencies:', error instanceof Error ? error.message : 'Unknown error');
    }

    return pythonDeps;
  }

  private async analyzeJavaDependencies(projectPath: string): Promise<JavaDependencies> {
    const pomPath = path.join(projectPath, 'pom.xml');
    const gradlePath = path.join(projectPath, 'build.gradle');
    const gradleKtsPath = path.join(projectPath, 'build.gradle.kts');

    const javaDeps: JavaDependencies = {
      hasPom: false,
      hasGradle: false,
      dependencies: []
    };

    try {
      if (await fs.pathExists(pomPath)) {
        javaDeps.hasPom = true;
        javaDeps.buildSystem = 'maven';
        // TODO: Parse pom.xml
      }

      if (await fs.pathExists(gradlePath) || await fs.pathExists(gradleKtsPath)) {
        javaDeps.hasGradle = true;
        javaDeps.buildSystem = 'gradle';
        // TODO: Parse build.gradle
      }
    } catch (error) {
      console.warn('⚠️  Could not analyze Java dependencies:', error instanceof Error ? error.message : 'Unknown error');
    }

    return javaDeps;
  }

  private async analyzeGoDependencies(projectPath: string): Promise<GoDependencies> {
    const goModPath = path.join(projectPath, 'go.mod');
    const goSumPath = path.join(projectPath, 'go.sum');

    const goDeps: GoDependencies = {
      hasGoMod: false,
      hasGoSum: false,
      dependencies: []
    };

    try {
      if (await fs.pathExists(goModPath)) {
        const goMod = await fs.readFile(goModPath, 'utf8');
        goDeps.hasGoMod = true;
        
        // Parse go.mod
        const moduleMatch = goMod.match(/module\s+(\S+)/);
        if (moduleMatch && moduleMatch[1]) {
          goDeps.module = moduleMatch[1];
        }

        const versionMatch = goMod.match(/go\s+(\S+)/);
        if (versionMatch && versionMatch[1]) {
          goDeps.goVersion = versionMatch[1];
        }

        // Extract dependencies
        const depMatches = goMod.match(/require\s+\(([\s\S]*?)\)/g);
        if (depMatches) {
          depMatches.forEach(match => {
            const deps = match.match(/(\S+)\s+(\S+)/g);
            if (deps) {
              deps.forEach(dep => {
                const parts = dep.split(/\s+/);
                if (parts.length >= 2 && parts[0] && parts[1]) {
                  goDeps.dependencies.push({ name: parts[0], version: parts[1] });
                }
              });
            }
          });
        }
      }

      if (await fs.pathExists(goSumPath)) {
        goDeps.hasGoSum = true;
      }
    } catch (error) {
      console.warn('⚠️  Could not analyze Go dependencies:', error instanceof Error ? error.message : 'Unknown error');
    }

    return goDeps;
  }

  private async analyzeRustDependencies(projectPath: string): Promise<RustDependencies> {
    const cargoTomlPath = path.join(projectPath, 'Cargo.toml');
    const cargoLockPath = path.join(projectPath, 'Cargo.lock');

    const rustDeps: RustDependencies = {
      hasCargoToml: false,
      hasCargoLock: false,
      dependencies: [],
      devDependencies: []
    };

    try {
      if (await fs.pathExists(cargoTomlPath)) {
        const cargoToml = await fs.readFile(cargoTomlPath, 'utf8');
        rustDeps.hasCargoToml = true;
        
        // Parse Cargo.toml
        const packageMatch = cargoToml.match(/\[package\]\s+name\s*=\s*["']([^"']+)["']/);
        if (packageMatch && packageMatch[1]) {
          rustDeps.package = packageMatch[1];
        }

        const versionMatch = cargoToml.match(/\[package\]\s+version\s*=\s*["']([^"']+)["']/);
        if (versionMatch && versionMatch[1]) {
          rustDeps.version = versionMatch[1];
        }

        // Extract dependencies
        const depMatches = cargoToml.match(/\[dependencies\]\s+([\s\S]*?)(?=\[|$)/g);
        if (depMatches) {
          depMatches.forEach(match => {
            const deps = match.match(/(\w+)\s*=\s*["']([^"']+)["']/g);
            if (deps) {
              deps.forEach(dep => {
                const parts = dep.split(/\s*=\s*["']/);
                if (parts.length >= 2 && parts[0] && parts[1]) {
                  rustDeps.dependencies.push({ name: parts[0], version: parts[1] });
                }
              });
            }
          });
        }

        // Extract dev dependencies
        const devDepMatches = cargoToml.match(/\[dev-dependencies\]\s+([\s\S]*?)(?=\[|$)/g);
        if (devDepMatches) {
          devDepMatches.forEach(match => {
            const deps = match.match(/(\w+)\s*=\s*["']([^"']+)["']/g);
            if (deps) {
              deps.forEach(dep => {
                const parts = dep.split(/\s*=\s*["']/);
                if (parts.length >= 2 && parts[0] && parts[1]) {
                  rustDeps.devDependencies.push({ name: parts[0], version: parts[1] });
                }
              });
            }
          });
        }
      }

      if (await fs.pathExists(cargoLockPath)) {
        rustDeps.hasCargoLock = true;
      }
    } catch (error) {
      console.warn('⚠️  Could not analyze Rust dependencies:', error instanceof Error ? error.message : 'Unknown error');
    }

    return rustDeps;
  }

  private parseRequirements(content: string): DependencyInfo[] {
    const dependencies: DependencyInfo[] = [];
    const lines = content.split('\n');

    lines.forEach(line => {
      line = line.trim();
      if (line && !line.startsWith('#')) {
        const parts = line.split(/[>=<!=]/);
        if (parts.length > 0 && parts[0]) {
          const name = parts[0].trim();
          const version = line.substring(name.length).trim();
          if (name) {
            dependencies.push({
              name,
              version
            });
          }
        }
      }
    });

    return dependencies;
  }
}
