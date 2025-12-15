export interface AnalyzeResult {
  errorCount: number;
  errors: RuleError[];
  dependencies: DependencyGraph;
  entryPath: string;
  analyzeTime: string;
}

export interface RuleError {
  file: string;
  ruleId: string;
  message: string;
  line?: number;
}

export interface DependencyGraph {
  nodes: DependencyNode[];
  links: DependencyLink[];
}

export interface DependencyNode {
  id: string;
  size: number;
  type: 'business' | 'third-party' | 'builtin';
  path?: string;
}

export interface DependencyLink {
  source: string;
  target: string;
}

export interface UploadParams {
  taskId: string;
  result: AnalyzeResult;
  token: string;
  serverUrl: string;
}

export interface UploadResponse {
  code: number;
  data: {
    reportUrl: string;
  };
  message: string;
}
