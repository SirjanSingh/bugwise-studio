import { motion } from "framer-motion";
import { FileUpload } from "@/components/FileUpload";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { History, Sparkles, Shield, Zap, Brain, LogIn } from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Shield,
      title: "Static Analysis",
      description: "Detect security vulnerabilities, code smells, and style issues",
    },
    {
      icon: Zap,
      title: "Dynamic Execution",
      description: "Runtime behavior analysis and crash detection",
    },
    {
      icon: Brain,
      title: "AI-Powered Fixes",
      description: "Get intelligent suggestions and auto-generated fixes",
    },
  ];

  return (
    <div className="min-h-screen w-full overflow-hidden">
      {/* Animated background gradients */}
      <div className="fixed inset-0 -z-10">
        <motion.div
          className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-16"
        >
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/20 text-primary">
              <Sparkles className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold">Bug Detector</h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate("/runs")} className="gap-2">
              <History className="w-4 h-4" />
              View History
            </Button>
            <Button onClick={() => navigate("/login")} className="gap-2">
              <LogIn className="w-4 h-4" />
              Sign In
            </Button>
          </div>
        </motion.div>

        {/* Hero Section */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent animate-float">
              Hybrid Static–Dynamic
              <br />
              Bug Detection
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Upload a Python script, analyze it with static rules, runtime behaviors, fuzzing,
              and AI-powered fix suggestions.
            </p>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid md:grid-cols-3 gap-6 mb-12"
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.1 }}
                className="glass rounded-xl p-6 hover:glow transition-all"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/20 text-primary flex items-center justify-center mb-4 mx-auto">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Upload Section */}
          <FileUpload />
        </div>
      </div>
    </div>
  );
};

export default Landing;
