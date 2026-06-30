"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AssessmentQuestion } from "@/app/generated/prisma/client";

interface Props {
  questions: AssessmentQuestion[];
  gameSessionId: string;
}

const LIKERT_OPTIONS = [
  { value: 1, label: "Sangat Tidak Setuju" },
  { value: 2, label: "Tidak Setuju" },
  { value: 3, label: "Setuju" },
  { value: 4, label: "Sangat Setuju" },
];

export default function PostAssessmentClient({ questions, gameSessionId }: Props) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const current = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const progress = ((currentIndex + 1) / questions.length) * 100;

  async function handleNext() {
    if (selected === null) return;

    const newAnswers = { ...answers, [current.id]: selected };
    setAnswers(newAnswers);

    if (isLast) {
      setSubmitting(true);
      await fetch("/api/game/post-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSessionId, answers: newAnswers }),
      });
      router.push("/game/done");
    } else {
      setCurrentIndex((i) => i + 1);
      setSelected(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-slate-400 text-sm mb-1">Post-Assessment — Skala FOMO</p>
        <div className="flex justify-between text-sm text-slate-400 mb-2">
          <span>Pertanyaan</span>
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

        <div className="grid grid-cols-2 gap-3">
          {LIKERT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSelected(opt.value)}
              className={`px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
                selected === opt.value
                  ? "border-amber-500 bg-amber-500/20 text-amber-300"
                  : "border-slate-700 hover:border-slate-500"
              }`}
            >
              <span className="block text-lg font-bold">{opt.value}</span>
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleNext}
        disabled={selected === null || submitting}
        className="w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-900 font-bold rounded-xl transition-colors"
      >
        {submitting ? "Menyimpan..." : isLast ? "Selesai" : "Lanjut →"}
      </button>
    </div>
  );
}
