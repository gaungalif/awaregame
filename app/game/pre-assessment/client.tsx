"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AssessmentQuestion } from "@/app/generated/prisma/client";

interface Props {
  questions: AssessmentQuestion[];
  gameSessionId: string;
}

export default function PreAssessmentClient({ questions, gameSessionId }: Props) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const current = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const progress = ((currentIndex + 1) / questions.length) * 100;

  async function handleNext() {
    if (!selected) return;

    const newAnswers = { ...answers, [current.id]: selected };
    setAnswers(newAnswers);

    if (isLast) {
      setSubmitting(true);
      await fetch("/api/game/pre-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSessionId, answers: newAnswers }),
      });
      router.push("/game/dashboard");
    } else {
      setCurrentIndex((i) => i + 1);
      setSelected(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex justify-between text-sm text-slate-400 mb-2">
          <span>Pre-Assessment</span>
          <span>{currentIndex + 1} / {questions.length}</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-2">
          <div
            className="bg-amber-500 h-2 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-700 bg-slate-800 p-6 space-y-6">
        <p className="text-lg font-medium leading-relaxed">{current.content}</p>

        <div className="space-y-3">
          {["Sangat Tidak Setuju", "Tidak Setuju", "Setuju", "Sangat Setuju"].map(
            (option) => (
              <button
                key={option}
                onClick={() => setSelected(option)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${
                  selected === option
                    ? "border-amber-500 bg-amber-500/20 text-amber-300"
                    : "border-slate-700 hover:border-slate-500"
                }`}
              >
                {option}
              </button>
            )
          )}
        </div>
      </div>

      <button
        onClick={handleNext}
        disabled={!selected || submitting}
        className="w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-900 font-bold rounded-xl transition-colors"
      >
        {submitting ? "Menyimpan..." : isLast ? "Selesai & Mulai Game" : "Lanjut →"}
      </button>
    </div>
  );
}
