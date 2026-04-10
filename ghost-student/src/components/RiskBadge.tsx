import { RiskLevel } from "@/types";

const config: Record<
  RiskLevel,
  { label: string; classes: string; dot: string }
> = {
  low: {
    label: "Low Risk",
    classes: "bg-risk-low/10 text-risk-low border-risk-low/30",
    dot: "bg-risk-low",
  },
  medium: {
    label: "Medium Risk",
    classes: "bg-risk-medium/10 text-risk-medium border-risk-medium/30",
    dot: "bg-risk-medium",
  },
  high: {
    label: "High Risk",
    classes: "bg-risk-high/10 text-risk-high border-risk-high/30",
    dot: "bg-risk-high",
  },
};

export default function RiskBadge({ level }: { level: RiskLevel }) {
  const { label, classes, dot } = config[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-500 border ${classes}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
