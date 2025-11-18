import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Play, Loader2, FileCode, Settings } from "lucide-react";
import { mockApi } from "@/api/mockApi";
import { useToast } from "@/hooks/use-toast";

const EditorPage = () => {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState({
    dynamic: true,
    fuzzing: true,
    ai: true,
  });
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const savedCode = localStorage.getItem("currentCode");
    if (savedCode) {
      setCode(savedCode);
    } else {
      navigate("/");
    }
  }, [navigate]);

  const handleRunAnalysis = async () => {
    setLoading(true);
    try {
      const run = await mockApi.startAnalysis("run_001", options);
      toast({
        title: "Analysis Complete",
        description: `Found ${run.issues.length} issues`,
      });
      navigate(`/analysis/${run.id}`);
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full p-6">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold mb-2">Code Editor</h1>
          <p className="text-muted-foreground">Review and analyze your Python code</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Editor */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <Card className="glass overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
                <FileCode className="w-4 h-4 text-primary" />
                <span className="font-medium">example.py</span>
              </div>
              <Editor
                height="70vh"
                defaultLanguage="python"
                value={code}
                onChange={(value) => setCode(value || "")}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            </Card>
          </motion.div>

          {/* Controls */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* File Info */}
            <Card className="glass p-6">
              <div className="flex items-center gap-2 mb-4">
                <Settings className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">Analysis Options</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="dynamic" className="cursor-pointer">
                    Dynamic Execution
                  </Label>
                  <Switch
                    id="dynamic"
                    checked={options.dynamic}
                    onCheckedChange={(checked) =>
                      setOptions({ ...options, dynamic: checked })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="fuzzing" className="cursor-pointer">
                    Fuzzing Mode
                  </Label>
                  <Switch
                    id="fuzzing"
                    checked={options.fuzzing}
                    onCheckedChange={(checked) =>
                      setOptions({ ...options, fuzzing: checked })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="ai" className="cursor-pointer">
                    AI Assist
                  </Label>
                  <Switch
                    id="ai"
                    checked={options.ai}
                    onCheckedChange={(checked) => setOptions({ ...options, ai: checked })}
                  />
                </div>
              </div>
            </Card>

            {/* Run Button */}
            <Card className="glass p-6">
              <Button
                onClick={handleRunAnalysis}
                disabled={loading}
                className="w-full gap-2 glow"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Run Analysis
                  </>
                )}
              </Button>
            </Card>

            {/* Status */}
            <Card className="glass p-6">
              <h3 className="font-semibold mb-3">Status</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">File Size</span>
                  <span>{(code.length / 1024).toFixed(2)} KB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Lines</span>
                  <span>{code.split("\n").length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Language</span>
                  <span className="text-primary">Python</span>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default EditorPage;
