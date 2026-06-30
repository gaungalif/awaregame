"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { GameLevel } from "@/app/generated/prisma/client";

const TIMER_SECONDS = 15;

interface Question {
  id: string;
  content: string;
  options: string[];
  correctAnswer: string;
  explanation: string | null;
}

interface Props {
  questions: Question[];
  gameSessionId: string;
  level: GameLevel;
  initialScore: number;
  initialImmunity: number;
  initialCombo: number;
}

type Feedback = {
  isCorrect: boolean | null;
  correctAnswer: string;
  explanation: string | null;
  scoreDelta: number;
  gainedImmunity: boolean;
};

export default function GameplayClient({
  questions,
  gameSessionId,
  level,
  initialScore,
  initialImmunity,
  initialCombo,
}: Props) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(initialScore);
  const [immunity, setImmunity] = useState(initialImmunity);
  const [combo, setCombo] = useState(initialCombo);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeImmunity, setActiveImmunity] = useState<string | null>(null);

  const current = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const progress = ((currentIndex + 1) / questions.length) * 100;

  const submitAnswer = useCallback(
    async (answer: string | null) => {
      if (submitting || feedback) return;
      setSubmitting(true);

      const startTime = Date.now();
      const timeTakenMs =
        answer === null ? TIMER_SECONDS * 1000 : (TIMER_SECONDS - timeLeft) * 1000 + (Date.now() - startTime);

      const res = await fetch("/api/game/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameSessionId,
          questionId: current.id,
          level,
          selectedAnswer: answer,
          timeTakenMs,
        }),
      });

      const data = await res.json() as {
        isCorrect: boolean | null;
        scoreDelta: number;
        gainedImmunity: boolean;
        newCombo: number;
        correctAnswer: string;
        explanation: string | null;
      };

      setScore((s) => Math.max(0, s + data.scoreDelta));
      setCombo(data.newCombo);
      if (data.gainedImmunity) setImmunity((i) => i + 1);
      setFeedback({
        isCorrect: data.isCorrect,
        correctAnswer: data.correctAnswer,
        explanation: data.explanation,
        scoreDelta: data.scoreDelta,
        gainedImmunity: data.gainedImmunity,
      });
      setSubmitting(false);
    },
    [submitting, feedback, timeLeft, current, gameSessionId, level]
  );

  // Timer
  useEffect(() => {
    if (feedback || selected || activeImmunity === "time_boost") return;

    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          submitAnswer(null);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentIndex, feedback, selected, activeImmunity, submitAnswer]);

  async function handleNext() {
    if (isLast) {
      await fetch("/api/game/progress", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSessionId, level }),
      });
      router.push("/game/dashboard");
    } else {
      setCurrentIndex((i) => i + 1);
      setTimeLeft(TIMER_SECONDS);
      setSelected(null);
      setFeedback(null);
      setActiveImmunity(null);
    }
  }

  function useImmunityPower(type: string) {
    if (immunity <= 0 || feedback) return;
    setImmunity((i) => i - 1);
    setActiveImmunity(type);
  }

  const displayOptions =
    activeImmunity === "hint"
      ? current.options.filter(
          (o, i) => o === current.correctAnswer || i === 0
        )
      : current.options;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-400">
          {level.replace("_", " ")} — Soal {currentIndex + 1}/{questions.length}
        </span>
        <span className="text-amber-400 font-bold">{score} poin</span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-slate-800 rounded-full h-1.5">
        <div
          className="bg-amber-500 h-1.5 rounded-full transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Timer + Combo */}
      <div className="flex items-center justify-between">
        <div
          className={`text-2xl font-bold ${
            timeLeft <= 5 ? "text-red-400 animate-pulse" : "text-white"
          }`}
        >
          {timeLeft}s
        </div>
        {combo > 0 && (
          <div className="text-amber-400 text-sm font-medium">
            🔥 Combo x{combo} {combo % 3 === 2 ? "(1 soal lagi → Immunity!)" : ""}
          </div>
        )}
        {immunity > 0 && !feedback && (
          <div className="flex gap-2">
            {[
              { type: "hint", label: "💡 Hint" },
              { type: "time_boost", label: "⏰ +10s" },
            ].map((imp) => (
              <button
                key={imp.type}
                onClick={() => useImmunityPower(imp.type)}
                className="px-2 py-1 text-xs bg-purple-700 hover:bg-purple-600 rounded-lg font-medium transition-colors"
              >
                {imp.label}
              </button>
            ))}
            <span className="text-purple-400 text-xs self-center">×{immunity}</span>
          </div>
        )}
      </div>

      {/* Question */}
      <div className="rounded-xl border border-slate-700 bg-slate-800 p-6">
        <p className="text-lg font-medium leading-relaxed">{current.content}</p>
      </div>

      {/* Options */}
      <div className="grid gap-3">
        {displayOptions.map((option) => {
          let style =
            "border-slate-700 hover:border-slate-500 text-left";
          if (feedback) {
            if (option === feedback.correctAnswer)
              style = "border-green-500 bg-green-900/30 text-green-300";
            else if (option === selected && !feedback.isCorrect)
              style = "border-red-500 bg-red-900/30 text-red-300";
            else style = "border-slate-800 opacity-50";
          } else if (selected === option) {
            style = "border-amber-500 bg-amber-500/20";
          }

          return (
            <button
              key={option}
              disabled={!!feedback || submitting}
              onClick={() => {
                setSelected(option);
                submitAnswer(option);
              }}
              className={`w-full px-4 py-3 rounded-xl border text-sm transition-colors ${style}`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          className={`rounded-xl border p-4 space-y-1 ${
            feedback.isCorrect === null
              ? "border-slate-600 bg-slate-800"
              : feedback.isCorrect
              ? "border-green-700 bg-green-900/20"
              : "border-red-700 bg-red-900/20"
          }`}
        >
          <p className="font-semibold text-sm">
            {feedback.isCorrect === null
              ? "⏰ Waktu habis! (0 poin)"
              : feedback.isCorrect
              ? `✓ Benar! +${feedback.scoreDelta} poin`
              : `✗ Salah! ${feedback.scoreDelta} poin`}
          </p>
          {feedback.explanation && (
            <p className="text-slate-400 text-sm">{feedback.explanation}</p>
          )}
          {feedback.gainedImmunity && (
            <p className="text-purple-400 text-sm">🛡️ Kamu mendapat Immunity!</p>
          )}

          <button
            onClick={handleNext}
            className="w-full mt-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-lg text-sm transition-colors"
          >
            {isLast ? "Selesaikan Level →" : "Soal Berikutnya →"}
          </button>
        </div>
      )}
    </div>
  );
}
