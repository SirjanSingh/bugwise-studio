import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Clock, FileCode, TrendingUp } from "lucide-react";
import { RunSummary } from "@/types";
import { mockApi } from "@/api/mockApi";
import { SeverityBadge } from "@/components/SeverityBadge";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

const Runs = () => {
  const navigate = useNavigate();
  const [runs, setRuns] = useState<RunSummary[]>([]);

  useEffect(() => {
    mockApi.getAllRuns().then(setRuns);
  }, []);

  const trendData = runs.map((run, index) => ({
    name: `Run ${index + 1}`,
    issues: run.totalIssues,
  }));

  const totalIssues = runs.reduce((sum, run) => sum + run.totalIssues, 0);
  const avgIssues = runs.length > 0 ? Math.round(totalIssues / runs.length) : 0;

  return (
    <div className="min-h-screen w-full p-6">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Analysis History</h1>
              <p className="text-muted-foreground">View and manage your previous analyses</p>
            </div>
            <Button onClick={() => navigate("/")} className="gap-2 glow">
              <Plus className="w-4 h-4" />
              New Analysis
            </Button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid md:grid-cols-3 gap-4 mb-6"
        >
          <Card className="glass p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Runs</p>
                <p className="text-3xl font-bold">{runs.length}</p>
              </div>
              <div className="p-3 rounded-lg bg-primary/20 text-primary">
                <FileCode className="w-6 h-6" />
              </div>
            </div>
          </Card>

          <Card className="glass p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Issues</p>
                <p className="text-3xl font-bold">{totalIssues}</p>
              </div>
              <div className="p-3 rounded-lg bg-destructive/20 text-destructive">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
          </Card>

          <Card className="glass p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Avg Issues/Run</p>
                <p className="text-3xl font-bold">{avgIssues}</p>
              </div>
              <div className="p-3 rounded-lg bg-secondary/20 text-secondary">
                <Clock className="w-6 h-6" />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card className="glass p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Issues Over Time
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorIssues" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="issues"
                  stroke="hsl(var(--primary))"
                  fillOpacity={1}
                  fill="url(#colorIssues)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Runs List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid gap-4"
        >
          {runs.map((run, index) => (
            <motion.div
              key={run.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className="glass p-6 hover:glow transition-all cursor-pointer"
                onClick={() => navigate(`/analysis/${run.id}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <FileCode className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold text-lg">{run.filename}</h3>
                      <span className="text-sm text-muted-foreground">
                        {new Date(run.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {run.criticalCount > 0 && (
                        <div className="flex items-center gap-1 text-sm">
                          <SeverityBadge severity="Critical" showIcon={false} />
                          <span className="text-muted-foreground">×{run.criticalCount}</span>
                        </div>
                      )}
                      {run.highCount > 0 && (
                        <div className="flex items-center gap-1 text-sm">
                          <SeverityBadge severity="High" showIcon={false} />
                          <span className="text-muted-foreground">×{run.highCount}</span>
                        </div>
                      )}
                      {run.mediumCount > 0 && (
                        <div className="flex items-center gap-1 text-sm">
                          <SeverityBadge severity="Medium" showIcon={false} />
                          <span className="text-muted-foreground">×{run.mediumCount}</span>
                        </div>
                      )}
                      {run.lowCount > 0 && (
                        <div className="flex items-center gap-1 text-sm">
                          <SeverityBadge severity="Low" showIcon={false} />
                          <span className="text-muted-foreground">×{run.lowCount}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">{run.totalIssues}</p>
                    <p className="text-sm text-muted-foreground">Total Issues</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default Runs;
