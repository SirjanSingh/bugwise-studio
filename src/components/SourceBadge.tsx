import { Source } from "@/types";
import { Code2, Play, GitMerge } from "lucide-react";

interface SourceBadgeProps {
  sources: Source[];
}

export const SourceBadge = ({ sources }: SourceBadgeProps) => {
  const getConfig = () => {
    if (sources.includes("both") || (sources.includes("static") && sources.includes("dynamic"))) {
      return {
        color: "bg-secondary/20 text-secondary border-secondary",
        icon: GitMerge,
        label: "Hybrid",
      };
    }
    if (sources.includes("dynamic")) {
      return {
        color: "bg-primary/20 text-primary border-primary",
        icon: Play,
        label: "Dynamic",
      };
    }
    return {
      color: "bg-muted-foreground/20 text-muted-foreground border-muted-foreground",
      icon: Code2,
      label: "Static",
    };
  };

  const config = getConfig();
  const Icon = config.icon;

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border ${config.color}`}
    >
      <Icon className="w-3 h-3" />
      <span>{config.label}</span>
    </div>
  );
};
