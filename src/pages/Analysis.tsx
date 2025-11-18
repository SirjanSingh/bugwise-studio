import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle,
  ArrowLeft,
  RefreshCw,
  Search,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Activity,
} from "lucide-react";
import { Run, Issue, Category, SeverityLabel } from "@/types";
import { mockApi } from "@/api/mockApi";
import { SeverityBadge } from "@/components/SeverityBadge";
import { CategoryBadge } from "@/components/CategoryBadge";
import { SourceBadge } from "@/components/SourceBadge";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const SEVERITY_COLORS = {
  Critical: "#ef4444",
  High: "#f97316",
  Medium: "#eab308",
  Low: "#22c55e",
};

const Analysis = () => {
  const { runId } = useParams();
  const navigate = useNavigate();
  const [run, setRun] = useState<Run | null>(null);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<Category | "all">("all");
  const [severityFilter, setSeverityFilter] = useState<SeverityLabel | "all">("all");
  const [showAI, setShowAI] = useState(false);

  useEffect(() => {
    if (runId) {
      mockApi.getRun(runId).then(setRun);
    }
  }, [runId]);

  if (!run) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin text-primary">
          <Activity className="w-8 h-8" />
        </div>
      </div>
    );
  }

  const filteredIssues = run.issues.filter((issue) => {
    const matchesSearch = issue.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || issue.category === categoryFilter;
    const matchesSeverity = severityFilter === "all" || issue.severityLabel === severityFilter;
    return matchesSearch && matchesCategory && matchesSeverity;
  });

  const severityCounts = {
    Critical: run.issues.filter((i) => i.severityLabel === "Critical").length,
    High: run.issues.filter((i) => i.severityLabel === "High").length,
    Medium: run.issues.filter((i) => i.severityLabel === "Medium").length,
    Low: run.issues.filter((i) => i.severityLabel === "Low").length,
  };

  const categoryData = Object.entries(
    run.issues.reduce((acc, issue) => {
      acc[issue.category] = (acc[issue.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const severityData = Object.entries(severityCounts).map(([name, value]) => ({
    name,
    value,
    color: SEVERITY_COLORS[name as SeverityLabel],
  }));

  return (
    <div className="min-h-screen w-full p-6">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Button variant="ghost" onClick={() => navigate("/runs")} className="mb-4 gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to History
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{run.filename}</h1>
              <p className="text-muted-foreground">
                {new Date(run.createdAt).toLocaleString()} • Run ID: {run.id}
              </p>
            </div>
            <Button variant="outline" className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Re-run Analysis
            </Button>
          </div>
        </motion.div>

        {/* Summary Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
        >
          {Object.entries(severityCounts).map(([severity, count]) => (
            <Card key={severity} className="glass p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{severity}</p>
                  <p className="text-2xl font-bold">{count}</p>
                </div>
                <AlertTriangle
                  className="w-8 h-8"
                  style={{ color: SEVERITY_COLORS[severity as SeverityLabel] }}
                />
              </div>
            </Card>
          ))}
        </motion.div>

        {/* Charts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid md:grid-cols-2 gap-6 mb-6"
        >
          <Card className="glass p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Issues by Severity
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={severityData}>
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="glass p-6">
            <h3 className="font-semibold mb-4">Category Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="hsl(var(--primary))"
                  dataKey="value"
                  label
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Issues List */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 space-y-4"
          >
            {/* Filters */}
            <Card className="glass p-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search issues..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as any)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="security">Security</SelectItem>
                    <SelectItem value="performance">Performance</SelectItem>
                    <SelectItem value="logic">Logic</SelectItem>
                    <SelectItem value="style">Style</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={severityFilter} onValueChange={(v) => setSeverityFilter(v as any)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Severities</SelectItem>
                    <SelectItem value="Critical">Critical</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </Card>

            {/* Issues Table */}
            <Card className="glass overflow-hidden">
              <div className="divide-y divide-border">
                {filteredIssues.map((issue, index) => (
                  <motion.div
                    key={issue.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/analysis/${runId}/issue/${issue.id}`)}
                  >
                    <div className="flex items-start gap-4">
                      <div className="text-sm text-muted-foreground font-mono">
                        L{issue.line}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <CategoryBadge category={issue.category} />
                          <SeverityBadge severity={issue.severityLabel} />
                          <SourceBadge sources={issue.sources} />
                        </div>
                        <p className="text-sm">{issue.message}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Code Editor */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
          >
            <Card className="glass overflow-hidden">
              <div className="p-3 border-b border-border">
                <h3 className="font-semibold text-sm">Code Preview</h3>
              </div>
              <Editor
                height="40vh"
                defaultLanguage="python"
                value={run.code}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 12,
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                }}
              />
            </Card>

            <Card className="glass p-4">
              <Button
                onClick={() => setShowAI(!showAI)}
                className="w-full gap-2"
                variant={showAI ? "default" : "outline"}
              >
                <Sparkles className="w-4 h-4" />
                {showAI ? "Hide AI Insights" : "Get AI Insights"}
              </Button>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Analysis;
