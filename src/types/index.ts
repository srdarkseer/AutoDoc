// Core types for AutoDoc

export interface ProjectAnalysis {
  projectPath: string;
  timestamp: string;
  options: AnalysisOptions;
  structure: ProjectStructure;
  files: SourceFile[];
  dependencies: Dependencies;
  statistics: ProjectStatistics;
  metadata: ProjectMetadata;
}

export interface AnalysisOptions {
  includePatterns?: string[];
  excludePatterns?: string[];
  maxFileSize?: number;
  includeComments?: boolean;
  includeTests?: boolean;
  includeNodeModules?: boolean;
}

export interface ProjectStructure {
  root: string;
  directories: DirectoryInfo[];
  files: FileInfo[];
  depth: number;
  totalFiles: number;
  totalDirectories: number;
  maxDepth: number;
}

export interface DirectoryInfo {
  name: string;
  path: string;
  relativePath: string;
  depth: number;
  type: DirectoryType;
  children: DirectoryInfo[];
}

export interface FileInfo {
  name: string;
  path: string;
  relativePath: string;
  depth: number;
  size: number;
  extension: string;
  language: string;
  type: FileType;
}

export interface SourceFile {
  path: string;
  relativePath: string;
  size: number;
  extension: string;
  language: string;
  analysis?: FileAnalysis;
}

export interface FileAnalysis {
  language: string;
  content: string;
  lines: number;
  size: number;
  functions?: FunctionInfo[];
  classes?: ClassInfo[];
  imports?: ImportInfo[];
  exports?: ExportInfo[];
  comments?: CommentInfo[];
  variables?: VariableInfo[];
  interfaces?: InterfaceInfo[];
  types?: TypeInfo[];
  decorators?: DecoratorInfo[];
  packages?: PackageInfo[];
  structs?: StructInfo[];
  enums?: EnumInfo[];
  error?: string;
}

export interface FunctionInfo {
  name: string;
  line: number;
  type?: 'function' | 'arrow' | 'method';
  parameters?: ParameterInfo[];
  returnType?: string;
  visibility?: 'public' | 'private' | 'protected';
  isStatic?: boolean;
  isAsync?: boolean;
}

export interface ClassInfo {
  name: string;
  line: number;
  extends?: string;
  implements?: string[];
  methods?: FunctionInfo[];
  properties?: PropertyInfo[];
  visibility?: 'public' | 'private' | 'protected';
}

export interface InterfaceInfo {
  name: string;
  line: number;
  extends?: string[];
  properties?: PropertyInfo[];
  methods?: FunctionInfo[];
}

export interface TypeInfo {
  name: string;
  line: number;
  definition?: string;
}

export interface StructInfo {
  name: string;
  line: number;
  fields?: FieldInfo[];
}

export interface EnumInfo {
  name: string;
  line: number;
  values?: EnumValueInfo[];
}

export interface ImportInfo {
  module: string;
  line: number;
  from?: string;
  default?: string;
  named?: string[];
  namespace?: string;
}

export interface ExportInfo {
  name: string;
  line: number;
  type?: 'default' | 'named' | 'namespace';
  value?: string;
}

export interface CommentInfo {
  content: string;
  line: number;
  type: 'line' | 'block' | 'doc';
  isDocComment?: boolean;
}

export interface VariableInfo {
  name: string;
  line: number;
  type?: string;
  value?: string;
  isConst?: boolean;
  isLet?: boolean;
  isVar?: boolean;
}

export interface PropertyInfo {
  name: string;
  line: number;
  type?: string;
  visibility?: 'public' | 'private' | 'protected';
  isStatic?: boolean;
  isReadonly?: boolean;
}

export interface ParameterInfo {
  name: string;
  type?: string;
  defaultValue?: string;
  isOptional?: boolean;
  isRest?: boolean;
}

export interface FieldInfo {
  name: string;
  type?: string;
  line: number;
  isPublic?: boolean;
  isPrivate?: boolean;
}

export interface EnumValueInfo {
  name: string;
  value?: string | number;
  line: number;
}

export interface DecoratorInfo {
  name: string;
  line: number;
  arguments?: string[];
}

export interface PackageInfo {
  name: string;
  line: number;
}

export interface Dependencies {
  node?: NodeDependencies;
  python?: PythonDependencies;
  java?: JavaDependencies;
  go?: GoDependencies;
  rust?: RustDependencies;
}

export interface NodeDependencies {
  hasPackageJson: boolean;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  scripts: Record<string, string>;
  engines: Record<string, string>;
  hasLockFile: boolean;
  lockFileType?: 'npm' | 'yarn' | 'pnpm';
}

export interface PythonDependencies {
  hasRequirements: boolean;
  hasPyProject: boolean;
  hasSetupPy: boolean;
  dependencies: DependencyInfo[];
  devDependencies: DependencyInfo[];
}

export interface JavaDependencies {
  hasPom: boolean;
  hasGradle: boolean;
  buildSystem?: 'maven' | 'gradle';
  dependencies: DependencyInfo[];
}

export interface GoDependencies {
  hasGoMod: boolean;
  hasGoSum: boolean;
  module?: string;
  goVersion?: string;
  dependencies: DependencyInfo[];
}

export interface RustDependencies {
  hasCargoToml: boolean;
  hasCargoLock: boolean;
  package?: string;
  version?: string;
  dependencies: DependencyInfo[];
  devDependencies: DependencyInfo[];
}

export interface DependencyInfo {
  name: string;
  version: string;
  type?: 'dependency' | 'devDependency' | 'peerDependency';
}

export interface ProjectStatistics {
  totalFiles: number;
  totalSize: number;
  languages: Record<string, number>;
  functions: number;
  classes: number;
  imports: number;
  comments: number;
  interfaces?: number;
  types?: number;
  structs?: number;
  enums?: number;
}

export interface ProjectMetadata {
  package?: PackageMetadata;
  readme?: string;
  hasGit: boolean;
  license?: string;
  repository?: string;
  homepage?: string;
  bugs?: string;
  keywords?: string[];
}

export interface PackageMetadata {
  name: string;
  version: string;
  description: string;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
}

export interface Documentation {
  id: string;
  analysisId: string;
  template: string;
  content: string;
  metadata: DocumentationMetadata;
  timestamp: string;
}

export interface DocumentationMetadata {
  title: string;
  description: string;
  version: string;
  author?: string;
  generatedBy: string;
  template: string;
  options: DocumentationOptions;
}

export interface DocumentationOptions {
  includeDiagrams?: boolean;
  includeExamples?: boolean;
  includeTests?: boolean;
  includeComments?: boolean;
  format?: 'markdown' | 'html' | 'pdf';
  theme?: string;
}

export type DirectoryType = 
  | 'source' | 'library' | 'test' | 'documentation' | 'assets' | 'public' 
  | 'static' | 'configuration' | 'scripts' | 'binaries' | 'utilities' 
  | 'helpers' | 'components' | 'pages' | 'views' | 'controllers' | 'models' 
  | 'services' | 'middleware' | 'routes' | 'api' | 'client' | 'server' 
  | 'frontend' | 'backend' | 'mobile' | 'ios' | 'android' | 'web' 
  | 'desktop' | 'cli' | 'tools' | 'build' | 'distribution' | 'release' 
  | 'deployment' | 'docker' | 'kubernetes' | 'terraform' | 'ansible' 
  | 'vagrant' | 'migrations' | 'seeds' | 'fixtures' | 'mocks' | 'stubs' 
  | 'types' | 'interfaces' | 'enums' | 'constants' | 'configurations' 
  | 'settings' | 'environment' | 'environments' | 'locales' | 'internationalization' 
  | 'translations' | 'themes' | 'styles' | 'images' | 'icons' | 'fonts' 
  | 'media' | 'videos' | 'audio' | 'files' | 'uploads' | 'downloads' 
  | 'temporary' | 'cache' | 'storage' | 'data' | 'database' | 'samples' 
  | 'examples' | 'demos' | 'playground' | 'sandbox' | 'experiments' 
  | 'research' | 'prototypes' | 'proof-of-concept' | 'general';

export type FileType = 
  | 'javascript' | 'typescript' | 'python' | 'java' | 'go' | 'rust' | 'cpp' 
  | 'c' | 'csharp' | 'php' | 'ruby' | 'swift' | 'kotlin' | 'scala' 
  | 'clojure' | 'haskell' | 'ocaml' | 'fsharp' | 'vbnet' | 'r' | 'matlab' 
  | 'perl' | 'shell' | 'powershell' | 'batch' | 'html' | 'css' | 'scss' 
  | 'sass' | 'less' | 'stylus' | 'xml' | 'json' | 'yaml' | 'toml' | 'ini' 
  | 'config' | 'environment' | 'markdown' | 'text' | 'csv' | 'sql' | 'graphql' 
  | 'protobuf' | 'thrift' | 'avro' | 'parquet' | 'hdf5' | 'netcdf' | 'fits' 
  | 'dicom' | 'nifti' | 'image' | 'pdf' | 'document' | 'spreadsheet' 
  | 'presentation' | 'audio' | 'video' | 'archive' | 'executable' | 'library' 
  | 'unknown';

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AnalysisResponse extends ApiResponse<ProjectAnalysis> {
  analysisId: string;
}

export interface DocumentationResponse extends ApiResponse<Documentation> {
  docId: string;
}

// Database types
export interface DatabaseAnalysis {
  id: string;
  projectPath: string;
  analysis: ProjectAnalysis;
  timestamp: string;
}

export interface DatabaseDocumentation {
  id: string;
  analysisId: string;
  documentation: Documentation;
  timestamp: string;
}
