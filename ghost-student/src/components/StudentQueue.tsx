import { StudentRecord } from "@/types";

interface Props {
  students: StudentRecord[];
  onRemove: (index: number) => void;
}

const trendLabel: Record<string, string> = {
  up: "↑",
  stable: "→",
  slightly_down: "↘",
  down: "↓",
};

export default function StudentQueue({ students, onRemove }: Props) {
  if (students.length === 0) return null;

  return (
    <div className="space-y-2">
      {students.map((s, i) => (
        <div
          key={i}
          className="flex items-center justify-between bg-paper border border-chalk rounded-xl px-4 py-3 gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display font-600 text-sm text-ink truncate">
              {s.name}
            </span>
            <span className="font-mono text-xs text-ink/40 hidden sm:block">
              {s.missed_assignments} missed · {s.quiz_average}% · {trendLabel[s.activity_trend]}
            </span>
          </div>
          <button
            onClick={() => onRemove(i)}
            className="text-ink/30 hover:text-risk-high transition-colors text-lg flex-shrink-0"
            title="Remove"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
