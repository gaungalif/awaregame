"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import type { GameLevel, SubGameType } from "@/app/generated/prisma/client";

const OBJECTIVE_TIMER_SECONDS = 15;
const DRAG_MATCH_TIMER_SECONDS = 40;

function timerSecondsFor(subGameType: SubGameType) {
  return subGameType === "DRAG_MATCH" ? DRAG_MATCH_TIMER_SECONDS : OBJECTIVE_TIMER_SECONDS;
}

function isObjectiveType(subGameType: SubGameType) {
  return subGameType === "MCQ" || subGameType === "TRUE_FALSE" || subGameType === "MITOS_FAKTA";
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface DecisionOption {
  text: string;
  score: number;
  feedback: string;
}

interface DragMatchPair {
  term: string;
  definition: string;
}

interface Question {
  id: string;
  subGameType: SubGameType;
  content: string;
  options: unknown;
  correctAnswer: string | null;
  explanation: string | null;
  maxPoints: number;
}

interface Props {
  questions: Question[];
  gameSessionId: string;
  level: GameLevel;
  initialScore: number;
  initialImmunity: number;
  initialCombo: number;
}

type AnswerResult = {
  subGameType: SubGameType;
  isCorrect: boolean | null;
  scoreDelta: number;
  maxPoints: number;
  gainedImmunity: boolean;
  newCombo: number;
  correctAnswer?: string | null;
  explanation?: string | null;
  chosenFeedback?: string | null;
  bestChoiceText?: string | null;
  correctPairs?: DragMatchPair[];
  correctCount?: number;
  totalPairs?: number;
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
  const current = questions[currentIndex];
  const [timeLeft, setTimeLeft] = useState(timerSecondsFor(current.subGameType));
  const [selected, setSelected] = useState<string | null>(null);
  const [dragMatched, setDragMatched] = useState<DragMatchPair[]>([]);
  const [feedback, setFeedback] = useState<AnswerResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeImmunity, setActiveImmunity] = useState<string | null>(null);

  const isLast = currentIndex === questions.length - 1;
  const progress = ((currentIndex + 1) / questions.length) * 100;

  const submitAnswer = useCallback(
    async (answer: string | null) => {
      if (submitting || feedback) return;
      setSubmitting(true);

      const timerTotal = timerSecondsFor(current.subGameType);
      const timeTakenMs = answer === null ? timerTotal * 1000 : (timerTotal - timeLeft) * 1000;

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

      const data = (await res.json()) as AnswerResult;

      setScore((s) => Math.max(0, s + data.scoreDelta));
      setCombo(data.newCombo);
      if (data.gainedImmunity) setImmunity((i) => i + 1);
      setFeedback(data);
      setSubmitting(false);
    },
    [submitting, feedback, timeLeft, current, gameSessionId, level]
  );

  // Timer
  useEffect(() => {
    if (feedback || activeImmunity === "time_boost") return;
    if (current.subGameType !== "DRAG_MATCH" && selected) return;

    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          if (current.subGameType === "DRAG_MATCH") {
            submitAnswer(dragMatched.length > 0 ? JSON.stringify(dragMatched) : null);
          } else {
            submitAnswer(null);
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentIndex, feedback, selected, activeImmunity, submitAnswer, current, dragMatched]);

  function handleDragMatchChange(next: DragMatchPair[]) {
    setDragMatched(next);
    const pairs = (current.options as DragMatchPair[]) ?? [];
    if (pairs.length > 0 && next.length === pairs.length && !feedback && !submitting) {
      submitAnswer(JSON.stringify(next));
    }
  }

  async function handleNext() {
    if (isLast) {
      await fetch("/api/game/progress", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSessionId, level }),
      });
      router.push("/game/dashboard");
    } else {
      const next = questions[currentIndex + 1];
      setCurrentIndex((i) => i + 1);
      setTimeLeft(timerSecondsFor(next.subGameType));
      setSelected(null);
      setDragMatched([]);
      setFeedback(null);
      setActiveImmunity(null);
    }
  }

  function activateImmunityPower(type: string) {
    if (immunity <= 0 || feedback) return;
    setImmunity((i) => i - 1);
    setActiveImmunity(type);
  }

  const objectiveOptions = isObjectiveType(current.subGameType) ? (current.options as string[]) : [];
  const displayOptions =
    activeImmunity === "hint"
      ? objectiveOptions.filter((o, i) => o === current.correctAnswer || i === 0)
      : objectiveOptions;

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
            {isObjectiveType(current.subGameType) && (
              <button
                onClick={() => activateImmunityPower("hint")}
                className="px-2 py-1 text-xs bg-purple-700 hover:bg-purple-600 rounded-lg font-medium transition-colors"
              >
                💡 Hint
              </button>
            )}
            <button
              onClick={() => activateImmunityPower("time_boost")}
              className="px-2 py-1 text-xs bg-purple-700 hover:bg-purple-600 rounded-lg font-medium transition-colors"
            >
              ⏰ +10s
            </button>
            <span className="text-purple-400 text-xs self-center">×{immunity}</span>
          </div>
        )}
      </div>

      {/* Question */}
      <div className="rounded-xl border border-slate-700 bg-slate-800 p-6">
        <p className="text-xs uppercase tracking-wide text-amber-500 mb-2">
          {SUB_GAME_LABEL[current.subGameType]} · {current.maxPoints} poin
        </p>
        <p className="text-lg font-medium leading-relaxed whitespace-pre-line">{current.content}</p>
      </div>

      {/* Answer area — branches per sub-game type */}
      {isObjectiveType(current.subGameType) && (
        <ObjectiveOptions
          options={displayOptions}
          selected={selected}
          feedback={feedback}
          submitting={submitting}
          onSelect={(option) => {
            setSelected(option);
            submitAnswer(option);
          }}
        />
      )}

      {current.subGameType === "DECISION_SCENARIO" && (
        <DecisionOptions
          options={current.options as DecisionOption[]}
          selected={selected}
          feedback={feedback}
          submitting={submitting}
          onSelect={(option) => {
            setSelected(option);
            submitAnswer(option);
          }}
        />
      )}

      {current.subGameType === "DRAG_MATCH" && (
        <DragMatchBoard
          key={current.id}
          pairs={current.options as DragMatchPair[]}
          disabled={!!feedback || submitting}
          matched={dragMatched}
          onChange={handleDragMatchChange}
        />
      )}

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
              : feedback.scoreDelta > 0
              ? `± Sebagian benar. +${feedback.scoreDelta} poin`
              : `✗ Kurang tepat. +${feedback.scoreDelta} poin`}
          </p>

          {current.subGameType === "DECISION_SCENARIO" && (
            <>
              {feedback.chosenFeedback && (
                <p className="text-slate-300 text-sm">{feedback.chosenFeedback}</p>
              )}
              {!feedback.isCorrect && feedback.bestChoiceText && (
                <p className="text-green-400 text-sm">Pilihan terbaik: {feedback.bestChoiceText}</p>
              )}
            </>
          )}

          {current.subGameType === "DRAG_MATCH" && (
            <div className="space-y-1">
              <p className="text-slate-400 text-sm">
                {feedback.correctCount}/{feedback.totalPairs} pasangan benar.
              </p>
              {!feedback.isCorrect && feedback.correctPairs && (
                <div className="text-xs text-slate-500 space-y-0.5">
                  {feedback.correctPairs.map((p) => (
                    <p key={p.term}>
                      <span className="text-slate-300">{p.term}</span> → {p.definition}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {isObjectiveType(current.subGameType) && feedback.explanation && (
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

const SUB_GAME_LABEL: Record<SubGameType, string> = {
  MCQ: "Pilihan Ganda",
  TRUE_FALSE: "Benar / Salah",
  DECISION_SCENARIO: "Skenario Keputusan",
  DRAG_MATCH: "Cocokkan Istilah",
  MITOS_FAKTA: "Mitos vs Fakta",
};

function ObjectiveOptions({
  options,
  selected,
  feedback,
  submitting,
  onSelect,
}: {
  options: string[];
  selected: string | null;
  feedback: AnswerResult | null;
  submitting: boolean;
  onSelect: (option: string) => void;
}) {
  return (
    <div className="grid gap-3">
      {options.map((option) => {
        let style = "border-slate-700 hover:border-slate-500 text-left";
        if (feedback) {
          if (option === feedback.correctAnswer) style = "border-green-500 bg-green-900/30 text-green-300";
          else if (option === selected && !feedback.isCorrect) style = "border-red-500 bg-red-900/30 text-red-300";
          else style = "border-slate-800 opacity-50";
        } else if (selected === option) {
          style = "border-amber-500 bg-amber-500/20";
        }

        return (
          <button
            key={option}
            disabled={!!feedback || submitting}
            onClick={() => onSelect(option)}
            className={`w-full px-4 py-3 rounded-xl border text-sm transition-colors ${style}`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

function DecisionOptions({
  options,
  selected,
  feedback,
  submitting,
  onSelect,
}: {
  options: DecisionOption[];
  selected: string | null;
  feedback: AnswerResult | null;
  submitting: boolean;
  onSelect: (option: string) => void;
}) {
  return (
    <div className="grid gap-3">
      {options.map((option, i) => {
        let style = "border-slate-700 hover:border-slate-500 text-left";
        if (feedback) {
          if (option.text === feedback.bestChoiceText) style = "border-green-500 bg-green-900/30 text-green-300";
          else if (option.text === selected && !feedback.isCorrect) style = "border-red-500 bg-red-900/30 text-red-300";
          else style = "border-slate-800 opacity-50";
        } else if (selected === option.text) {
          style = "border-amber-500 bg-amber-500/20";
        }

        return (
          <button
            key={option.text}
            disabled={!!feedback || submitting}
            onClick={() => onSelect(option.text)}
            className={`w-full px-4 py-3 rounded-xl border text-sm transition-colors ${style}`}
          >
            <span className="font-semibold mr-2">{String.fromCharCode(65 + i)})</span>
            {option.text}
          </button>
        );
      })}
    </div>
  );
}

function DragMatchBoard({
  pairs,
  disabled,
  matched,
  onChange,
}: {
  pairs: DragMatchPair[];
  disabled: boolean;
  matched: DragMatchPair[];
  onChange: (matched: DragMatchPair[]) => void;
}) {
  const terms = useMemo(() => shuffle(pairs.map((p) => p.term)), [pairs]);
  const definitions = useMemo(() => shuffle(pairs.map((p) => p.definition)), [pairs]);
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);

  function pickTerm(term: string) {
    if (disabled) return;
    setSelectedTerm((t) => (t === term ? null : term));
  }

  function pickDefinition(definition: string) {
    if (disabled || !selectedTerm) return;
    if (matched.some((m) => m.definition === definition)) return;
    onChange([...matched, { term: selectedTerm, definition }]);
    setSelectedTerm(null);
  }

  function unmatch(term: string) {
    if (disabled) return;
    onChange(matched.filter((m) => m.term !== term));
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">
        Ketuk istilah di kiri, lalu ketuk definisi yang cocok di kanan. ({matched.length}/{pairs.length}{" "}
        pasangan)
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {terms.map((term) => {
            const isMatched = matched.some((m) => m.term === term);
            return (
              <button
                key={term}
                disabled={disabled}
                onClick={() => (isMatched ? unmatch(term) : pickTerm(term))}
                className={`w-full px-3 py-2 rounded-lg border text-xs text-left transition-colors ${
                  isMatched
                    ? "border-green-600 bg-green-900/20 text-green-300"
                    : selectedTerm === term
                    ? "border-amber-500 bg-amber-500/20"
                    : "border-slate-700 hover:border-slate-500"
                }`}
              >
                {term}
                {isMatched ? " ✓" : ""}
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {definitions.map((definition) => {
            const isMatched = matched.some((m) => m.definition === definition);
            return (
              <button
                key={definition}
                disabled={disabled || isMatched || !selectedTerm}
                onClick={() => pickDefinition(definition)}
                className={`w-full px-3 py-2 rounded-lg border text-xs text-left transition-colors disabled:opacity-40 ${
                  isMatched
                    ? "border-green-600 bg-green-900/20 text-green-300"
                    : "border-slate-700 hover:border-slate-500"
                }`}
              >
                {definition}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
