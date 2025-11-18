export type SeverityLabel = "Critical" | "High" | "Medium" | "Low";
export type Category = "security" | "performance" | "logic" | "style";
export type Source = "static" | "dynamic" | "both";

export interface Issue {
  id: string;
  line: number;
  category: Category;
  severityLabel: SeverityLabel;
  severity: number;
  message: string;
  sources: Source[];
  explanation?: string;
  suggestedFix?: string;
  executionTrace?: string[];
  fuzzResult?: string;
  taintFlow?: string;
}

export interface Run {
  id: string;
  filename: string;
  createdAt: string;
  code: string;
  issues: Issue[];
  status: "success" | "crash" | "timeout";
  exitCode: number;
  runtime: number;
  dynamicEnabled: boolean;
  fuzzingEnabled: boolean;
  aiEnabled: boolean;
}

export interface AIResponse {
  summary: string;
  reasoning: string;
  tips: string[];
  refactoredCode?: string;
}

export interface RunSummary {
  id: string;
  filename: string;
  createdAt: string;
  totalIssues: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}
