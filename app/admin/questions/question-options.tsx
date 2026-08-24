import type { SubGameType } from "@/app/generated/prisma/client";

interface DecisionOption {
  text: string;
  score: number;
  feedback: string;
}

interface DragMatchPair {
  term: string;
  definition: string;
}

export function QuestionOptions({
  question,
}: {
  question: {
    subGameType: SubGameType;
    options: unknown;
    correctAnswer: string | null;
    maxPoints: number;
  };
}) {
  if (question.subGameType === "DECISION_SCENARIO") {
    const options = question.options as DecisionOption[];
    return (
      <div className="space-y-1">
        {options.map((opt) => (
          <div
            key={opt.text}
            className={`text-xs px-2 py-1 rounded ${
              opt.score === question.maxPoints
                ? "bg-green-800 text-green-300 font-medium"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {opt.score === question.maxPoints ? "✓ " : ""}
            {opt.text} — <span className="italic">{opt.feedback}</span>
          </div>
        ))}
      </div>
    );
  }

  if (question.subGameType === "DRAG_MATCH") {
    const pairs = question.options as DragMatchPair[];
    return (
      <div className="space-y-1">
        {pairs.map((p) => (
          <div key={p.term} className="text-xs px-2 py-1 rounded bg-slate-800 text-slate-400">
            <span className="text-slate-200">{p.term}</span> → {p.definition}
          </div>
        ))}
      </div>
    );
  }

  const opts = question.options as string[];
  return (
    <div className="flex flex-wrap gap-2">
      {opts.map((opt) => (
        <span
          key={opt}
          className={`text-xs px-2 py-1 rounded ${
            opt === question.correctAnswer
              ? "bg-green-800 text-green-300 font-medium"
              : "bg-slate-800 text-slate-400"
          }`}
        >
          {opt === question.correctAnswer ? "✓ " : ""}
          {opt}
        </span>
      ))}
    </div>
  );
}
