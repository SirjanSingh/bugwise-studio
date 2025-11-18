import { Category } from "@/types";
import { Shield, Zap, Brain, Palette } from "lucide-react";

interface CategoryBadgeProps {
  category: Category;
}

const categoryConfig = {
  security: {
    color: "bg-red-500/20 text-red-400 border-red-500/50",
    icon: Shield,
    label: "Security",
  },
  performance: {
    color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/50",
    icon: Zap,
    label: "Performance",
  },
  logic: {
    color: "bg-blue-500/20 text-blue-400 border-blue-500/50",
    icon: Brain,
    label: "Logic",
  },
  style: {
    color: "bg-purple-500/20 text-purple-400 border-purple-500/50",
    icon: Palette,
    label: "Style",
  },
};

export const CategoryBadge = ({ category }: CategoryBadgeProps) => {
  const config = categoryConfig[category];
  const Icon = config.icon;

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}
    >
      <Icon className="w-3 h-3" />
      <span>{config.label}</span>
    </div>
  );
};
