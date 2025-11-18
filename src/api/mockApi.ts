import { Run, Issue, AIResponse, RunSummary } from "@/types";

// Mock code samples
const MOCK_CODE = `def validate_input(user_input):
    # Security Issue: No input validation
    query = "SELECT * FROM users WHERE id = " + user_input
    return query

def process_data(data):
    # Performance Issue: Inefficient loop
    result = []
    for i in range(len(data)):
        for j in range(len(data)):
            result.append(data[i] * data[j])
    return result

def divide_numbers(a, b):
    # Logic Issue: No zero check
    return a / b

def format_output(value):
    # Style Issue: Inconsistent naming
    MyResult = value.upper()
    return MyResult

# Taint flow issue
def unsafe_exec(user_code):
    exec(user_code)  # Critical security issue

def main():
    data = [1, 2, 3, 4, 5]
    result = process_data(data)
    user_input = input("Enter ID: ")
    query = validate_input(user_input)
    print(query)
`;

// Mock issues
const generateMockIssues = (): Issue[] => [
  {
    id: "1",
    line: 3,
    category: "security",
    severityLabel: "Critical",
    severity: 10,
    message: "SQL Injection vulnerability: User input directly concatenated to SQL query",
    sources: ["static", "dynamic"],
    explanation: "This code is vulnerable to SQL injection attacks. An attacker could manipulate the query by providing malicious input.",
    suggestedFix: `def validate_input(user_input):
    # Use parameterized queries
    query = "SELECT * FROM users WHERE id = ?"
    return query, [user_input]`,
    executionTrace: ["main()", "validate_input(user_input)", "SQL query execution"],
    taintFlow: "user_input (tainted) → query string → database",
  },
  {
    id: "2",
    line: 8,
    category: "performance",
    severityLabel: "High",
    severity: 8,
    message: "O(n²) complexity: Nested loops can be optimized",
    sources: ["static"],
    explanation: "The nested loop creates quadratic time complexity, which will be slow for large datasets.",
    suggestedFix: `def process_data(data):
    # Use NumPy for better performance
    import numpy as np
    data_array = np.array(data)
    return np.outer(data_array, data_array).flatten()`,
    executionTrace: ["main()", "process_data(data)", "nested loop execution"],
  },
  {
    id: "3",
    line: 15,
    category: "logic",
    severityLabel: "High",
    severity: 8,
    message: "ZeroDivisionError: Division by zero not handled",
    sources: ["both"],
    explanation: "This function will crash if 'b' is zero. Always check for zero before division.",
    suggestedFix: `def divide_numbers(a, b):
    if b == 0:
        raise ValueError("Cannot divide by zero")
    return a / b`,
    executionTrace: ["main()", "divide_numbers(a, b)", "ZeroDivisionError raised"],
    fuzzResult: "Fuzz test failed with input: divide_numbers(10, 0)",
  },
  {
    id: "4",
    line: 20,
    category: "style",
    severityLabel: "Low",
    severity: 3,
    message: "PEP 8: Variable name should be lowercase with underscores",
    sources: ["static"],
    explanation: "Python naming conventions recommend snake_case for variables.",
    suggestedFix: `def format_output(value):
    my_result = value.upper()
    return my_result`,
  },
  {
    id: "5",
    line: 25,
    category: "security",
    severityLabel: "Critical",
    severity: 10,
    message: "Code injection vulnerability: Using exec() with user input",
    sources: ["static"],
    explanation: "exec() executes arbitrary code and is extremely dangerous with user input.",
    suggestedFix: `# Remove exec() entirely or use a safe sandbox environment
def unsafe_exec(user_code):
    # Don't use exec() with user input!
    # Consider using ast.literal_eval() for safe evaluation
    pass`,
    taintFlow: "user_code (tainted) → exec() → arbitrary code execution",
  },
  {
    id: "6",
    line: 28,
    category: "performance",
    severityLabel: "Medium",
    severity: 5,
    message: "Inefficient data structure: List append in loop",
    sources: ["static"],
    explanation: "Appending to lists in nested loops is inefficient. Consider using list comprehension or NumPy.",
  },
];

// Mock runs
const mockRuns: Run[] = [
  {
    id: "run_001",
    filename: "example.py",
    createdAt: new Date().toISOString(),
    code: MOCK_CODE,
    issues: generateMockIssues(),
    status: "success",
    exitCode: 0,
    runtime: 1.23,
    dynamicEnabled: true,
    fuzzingEnabled: true,
    aiEnabled: true,
  },
  {
    id: "run_002",
    filename: "auth_handler.py",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    code: MOCK_CODE,
    issues: generateMockIssues().slice(0, 3),
    status: "success",
    exitCode: 0,
    runtime: 0.89,
    dynamicEnabled: true,
    fuzzingEnabled: false,
    aiEnabled: true,
  },
  {
    id: "run_003",
    filename: "data_processor.py",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    code: MOCK_CODE,
    issues: generateMockIssues().slice(0, 4),
    status: "crash",
    exitCode: 1,
    runtime: 2.45,
    dynamicEnabled: true,
    fuzzingEnabled: true,
    aiEnabled: false,
  },
];

export const mockApi = {
  uploadFile: async (file: File): Promise<{ runId: string; code: string }> => {
    // Simulate upload delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      runId: "run_001",
      code: MOCK_CODE,
    };
  },

  startAnalysis: async (
    runId: string,
    options: { dynamic: boolean; fuzzing: boolean; ai: boolean }
  ): Promise<Run> => {
    // Simulate analysis delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return mockRuns[0];
  },

  getRun: async (runId: string): Promise<Run> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return mockRuns.find((r) => r.id === runId) || mockRuns[0];
  },

  getAllRuns: async (): Promise<RunSummary[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return mockRuns.map((run) => ({
      id: run.id,
      filename: run.filename,
      createdAt: run.createdAt,
      totalIssues: run.issues.length,
      criticalCount: run.issues.filter((i) => i.severityLabel === "Critical").length,
      highCount: run.issues.filter((i) => i.severityLabel === "High").length,
      mediumCount: run.issues.filter((i) => i.severityLabel === "Medium").length,
      lowCount: run.issues.filter((i) => i.severityLabel === "Low").length,
    }));
  },

  getAISuggestions: async (runId: string): Promise<AIResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return {
      summary: "Your code has 6 issues across security, performance, logic, and style categories.",
      reasoning:
        "The most critical issues are SQL injection and code execution vulnerabilities, which could allow attackers to compromise your system. Performance issues with nested loops will cause slowdowns with larger datasets.",
      tips: [
        "Always use parameterized queries to prevent SQL injection",
        "Validate and sanitize all user inputs",
        "Never use exec() with user-provided code",
        "Consider using NumPy for array operations",
        "Follow PEP 8 style guidelines for better code readability",
      ],
      refactoredCode: `# Refactored version with fixes applied
import numpy as np
from typing import Tuple, List

def validate_input(user_input: str) -> Tuple[str, List[str]]:
    """Safely validate user input using parameterized queries."""
    query = "SELECT * FROM users WHERE id = ?"
    return query, [user_input]

def process_data(data: List[int]) -> np.ndarray:
    """Efficiently process data using NumPy."""
    data_array = np.array(data)
    return np.outer(data_array, data_array).flatten()

def divide_numbers(a: float, b: float) -> float:
    """Safely divide two numbers with zero check."""
    if b == 0:
        raise ValueError("Cannot divide by zero")
    return a / b

def format_output(value: str) -> str:
    """Format output following PEP 8 naming conventions."""
    my_result = value.upper()
    return my_result

def main():
    data = [1, 2, 3, 4, 5]
    result = process_data(data)
    print(f"Processed data: {result}")
`,
    };
  },
};
