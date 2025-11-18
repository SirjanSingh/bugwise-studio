import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Copy, Sparkles, CheckCircle2 } from "lucide-react";
import { Run, Issue } from "@/types";
import { mockApi } from "@/api/mockApi";
import { SeverityBadge } from "@/components/SeverityBadge";
import { CategoryBadge } from "@/components/CategoryBadge";
import { SourceBadge } from "@/components/SourceBadge";
import { useToast } from "@/hooks/use-toast";

const IssueDetail = () => {
  const { runId, issueIndex } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [run, setRun] = useState<Run | null>(null);
  const [issue, setIssue] = useState<Issue | null>(null);

  useEffect(() => {
    if (runId && issueIndex) {
      mockApi.getRun(runId).then((r) => {
        setRun(r);
        const foundIssue = r.issues.find((i) => i.id === issueIndex);
        setIssue(foundIssue || null);
      });
    }
  }, [runId, issueIndex]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Code has been copied to your clipboard",
    });
  };

  if (!run || !issue) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin text-primary">
          <Sparkles className="w-8 h-8" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full p-6">
      <div className="container mx-auto max-w-6xl">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <Button
            variant="ghost"
            onClick={() => navigate(`/analysis/${runId}`)}
            className="mb-4 gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Analysis
          </Button>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Issue Details */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Header */}
            <Card className="glass p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <CategoryBadge category={issue.category} />
                  <SeverityBadge severity={issue.severityLabel} />
                  <SourceBadge sources={issue.sources} />
                  <span className="text-sm text-muted-foreground">Line {issue.line}</span>
                </div>
                <h1 className="text-2xl font-bold">{issue.message}</h1>
              </div>
            </Card>

            {/* Tabs */}
            <Card className="glass overflow-hidden">
              <Tabs defaultValue="explanation" className="w-full">
                <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0">
                  <TabsTrigger value="explanation" className="rounded-none">
                    Explanation
                  </TabsTrigger>
                  <TabsTrigger value="fix" className="rounded-none">
                    Suggested Fix
                  </TabsTrigger>
                  {issue.executionTrace && (
                    <TabsTrigger value="trace" className="rounded-none">
                      Execution Trace
                    </TabsTrigger>
                  )}
                  {issue.fuzzResult && (
                    <TabsTrigger value="fuzz" className="rounded-none">
                      Fuzzing
                    </TabsTrigger>
                  )}
                </TabsList>

                <div className="p-6">
                  <TabsContent value="explanation" className="mt-0">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold mb-2 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-primary" />
                          AI Explanation
                        </h3>
                        <p className="text-muted-foreground">{issue.explanation}</p>
                      </div>
                      {issue.taintFlow && (
                        <div className="p-4 rounded-lg bg-muted/50 border border-border">
                          <h4 className="font-semibold mb-2 text-sm">Taint Flow</h4>
                          <code className="text-sm text-primary">{issue.taintFlow}</code>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="fix" className="mt-0">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">Suggested Fix</h3>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopy(issue.suggestedFix || "")}
                          className="gap-2"
                        >
                          <Copy className="w-3 h-3" />
                          Copy
                        </Button>
                      </div>
                      <div className="rounded-lg overflow-hidden border border-border">
                        <Editor
                          height="300px"
                          defaultLanguage="python"
                          value={issue.suggestedFix}
                          theme="vs-dark"
                          options={{
                            readOnly: true,
                            minimap: { enabled: false },
                            fontSize: 13,
                            scrollBeyondLastLine: false,
                          }}
                        />
                      </div>
                    </div>
                  </TabsContent>

                  {issue.executionTrace && (
                    <TabsContent value="trace" className="mt-0">
                      <div className="space-y-3">
                        <h3 className="font-semibold">Execution Timeline</h3>
                        {issue.executionTrace.map((step, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border"
                          >
                            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold">
                              {index + 1}
                            </div>
                            <code className="text-sm">{step}</code>
                          </div>
                        ))}
                      </div>
                    </TabsContent>
                  )}

                  {issue.fuzzResult && (
                    <TabsContent value="fuzz" className="mt-0">
                      <div className="space-y-4">
                        <h3 className="font-semibold">Fuzzing Results</h3>
                        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/50">
                          <code className="text-sm text-destructive">{issue.fuzzResult}</code>
                        </div>
                      </div>
                    </TabsContent>
                  )}
                </div>
              </Tabs>
            </Card>
          </motion.div>

          {/* Code Preview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <Card className="glass overflow-hidden">
              <div className="p-3 border-b border-border">
                <h3 className="font-semibold text-sm">Code Context</h3>
              </div>
              <Editor
                height="60vh"
                defaultLanguage="python"
                value={run.code}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 12,
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                  glyphMargin: true,
                }}
                onMount={(editor) => {
                  // Highlight the issue line
                  editor.revealLineInCenter(issue.line);
                  editor.deltaDecorations(
                    [],
                    [
                      {
                        range: {
                          startLineNumber: issue.line,
                          startColumn: 1,
                          endLineNumber: issue.line,
                          endColumn: 1000,
                        },
                        options: {
                          isWholeLine: true,
                          className: "bg-destructive/20",
                          glyphMarginClassName: "text-destructive",
                        },
                      },
                    ]
                  );
                }}
              />
            </Card>

            <Card className="glass p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="w-4 h-4" />
                <span>Line {issue.line} highlighted</span>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default IssueDetail;
