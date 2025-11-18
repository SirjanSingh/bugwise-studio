import { SeverityLabel } from "@/types";
import { AlertTriangle, AlertCircle, Info, CheckCircle } from "lucide-react";

interface SeverityBadgeProps {
  severity: SeverityLabel;
  showIcon?: boolean;
}

const severityConfig = {
  Critical: {
    color: "bg-severity-critical/20 text-severity-critical border-severity-critical",
    icon: AlertTriangle,
    emoji: "🔥",
  },
  High: {
    color: "bg-severity-high/20 text-severity-high border-severity-high",
    icon: AlertCircle,
    emoji: "⚠️",
  },
  Medium: {
    color: "bg-severity-medium/20 text-severity-medium border-severity-medium",
    icon: Info,
    emoji: "⚡",
  },
  Low: {
    color: "bg-severity-low/20 text-severity-low border-severity-low",
    icon: CheckCircle,
    emoji: "🟡",
  },
};

export const SeverityBadge = ({ severity, showIcon = true }: SeverityBadgeProps) => {
  const config = severityConfig[severity];
  const Icon = config.icon;

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}
    >
      {showIcon && (
        <>
          <span>{config.emoji}</span>
          <Icon className="w-3 h-3" />
        </>
      )}
      <span>{severity}</span>
    </div>
  );
};
