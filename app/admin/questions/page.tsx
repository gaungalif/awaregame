import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { maxPointsFor } from "@/lib/scoring";
import { level1Questions, level2Questions, level3Questions, dailyQuestion } from "@/lib/question-bank";
import { revalidatePath } from "next/cache";
import type { GameLevel, SubGameType } from "@/app/generated/prisma/client";
import QuestionForm from "./question-form";
import ReseedButton from "./reseed-button";

const LEVEL_LABELS: Record<string, string> = {
  QUIZ_1: "Quiz Level 1 — Basic & History",
  QUIZ_2: "Quiz Level 2 — Ecosystem & Asset Analysis",
  QUIZ_3: "Quiz Level 3 — Risk Management & Decision Making",
  DAILY: "Daily Challenge",
};

const TYPE_LABELS: Record<SubGameType, string> = {
  MCQ: "Pilihan Ganda",
  TRUE_FALSE: "Benar / Salah",
  DECISION_SCENARIO: "Decision Scenario",
  DRAG_MATCH: "Drag & Match",
  MITOS_FAKTA: "Mitos vs Fakta",
};

interface DecisionOption {
  text: string;
  score: number;
  feedback: string;
}

interface DragMatchPair {
  term: string;
  definition: string;
}

async function createQuestion(formData: FormData) {
  "use server";
  const level = formData.get("level") as GameLevel;
  const subGameType = formData.get("subGameType") as SubGameType;
  const content = formData.get("content") as string;
  const maxPoints = maxPointsFor(level, subGameType);

  const count = await prisma.question.count({ where: { level } });
  const orderIndex = count + 1;

  if (subGameType === "MCQ") {
    const opts = [
      formData.get("mcqOptA") as string,
      formData.get("mcqOptB") as string,
      formData.get("mcqOptC") as string,
      formData.get("mcqOptD") as string,
    ];
    const correctIndex = Number(formData.get("mcqCorrect"));
    await prisma.question.create({
      data: {
        level,
        subGameType,
        content,
        options: opts,
        correctAnswer: opts[correctIndex],
        explanation: (formData.get("explanation") as string) || null,
        maxPoints,
        orderIndex,
      },
    });
  } else if (subGameType === "TRUE_FALSE") {
    await prisma.question.create({
      data: {
        level,
        subGameType,
        content,
        options: ["BENAR", "SALAH"],
        correctAnswer: formData.get("tfCorrect") as string,
        explanation: (formData.get("explanation") as string) || null,
        maxPoints,
        orderIndex,
      },
    });
  } else if (subGameType === "MITOS_FAKTA") {
    await prisma.question.create({
      data: {
        level,
        subGameType,
        content,
        options: ["FAKTA", "MITOS"],
        correctAnswer: formData.get("mfCorrect") as string,
        explanation: (formData.get("explanation") as string) || null,
        maxPoints,
        orderIndex,
      },
    });
  } else if (subGameType === "DECISION_SCENARIO") {
    const bestIndex = Number(formData.get("decisionBest"));
    const options = [0, 1, 2].map((i) => ({
      text: formData.get(`decisionText${i}`) as string,
      feedback: formData.get(`decisionFeedback${i}`) as string,
      score: i === bestIndex ? maxPoints : 0,
    }));
    await prisma.question.create({
      data: {
        level,
        subGameType,
        content,
        options,
        correctAnswer: null,
        explanation: null,
        maxPoints,
        orderIndex,
      },
    });
  } else if (subGameType === "DRAG_MATCH") {
    const options = [0, 1, 2, 3].map((i) => ({
      term: formData.get(`pairTerm${i}`) as string,
      definition: formData.get(`pairDef${i}`) as string,
    }));
    await prisma.question.create({
      data: {
        level,
        subGameType,
        content,
        options,
        correctAnswer: null,
        explanation: null,
        maxPoints,
        orderIndex,
      },
    });
  }

  revalidatePath("/admin/questions");
}

async function deleteQuestion(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  await prisma.question.delete({ where: { id } });
  revalidatePath("/admin/questions");
}

/**
 * Wipes all QUIZ_1/2/3 + DAILY questions and reloads them from lib/question-bank.ts
 * (the A.W.A.R.E guideline + bank soal content). Runs entirely inside the deployed
 * app, using its own runtime DATABASE_URL, so no local DB access is needed to
 * update production content — just click the button while logged in as admin.
 */
async function reseedQuestionBank() {
  "use server";
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  // GameAnswer & DailyChallenge lama dihapus dulu karena FK ke Question
  await prisma.gameAnswer.deleteMany({
    where: { level: { in: ["QUIZ_1", "QUIZ_2", "QUIZ_3", "DAILY"] } },
  });
  await prisma.dailyChallenge.deleteMany({});
  await prisma.question.deleteMany({
    where: { level: { in: ["QUIZ_1", "QUIZ_2", "QUIZ_3", "DAILY"] } },
  });
  await prisma.question.createMany({
    data: [...level1Questions, ...level2Questions, ...level3Questions, dailyQuestion],
  });

  revalidatePath("/admin/questions");
}

export default async function AdminQuestionsPage() {
  const questions = await prisma.question.findMany({
    orderBy: [{ level: "asc" }, { orderIndex: "asc" }],
  });

  const grouped = questions.reduce(
    (acc, q) => {
      if (!acc[q.level]) acc[q.level] = [];
      acc[q.level].push(q);
      return acc;
    },
    {} as Record<string, typeof questions>
  );

  const totalByLevel = Object.fromEntries(
    Object.entries(grouped).map(([lvl, qs]) => [lvl, qs.length])
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Soal Quiz</h1>
        <div className="flex items-center gap-4">
          <div className="flex gap-3 text-sm text-slate-400">
            {Object.keys(LEVEL_LABELS).map((key) => (
              <span key={key}>
                <span className="text-white font-bold">{totalByLevel[key] ?? 0}</span> {key}
              </span>
            ))}
          </div>
          <ReseedButton reseedQuestionBank={reseedQuestionBank} />
        </div>
      </div>

      <QuestionForm createQuestion={createQuestion} />

      {/* Question List */}
      {Object.keys(LEVEL_LABELS).map((level) => {
        const qs = grouped[level] ?? [];
        return (
          <div key={level} className="space-y-3">
            <h2 className="font-semibold text-amber-400">
              {LEVEL_LABELS[level]}{" "}
              <span className="text-slate-500 text-sm font-normal">({qs.length} soal)</span>
            </h2>

            {qs.length === 0 ? (
              <p className="text-slate-600 text-sm">Belum ada soal.</p>
            ) : (
              <div className="space-y-2">
                {qs.map((q, idx) => (
                  <div
                    key={q.id}
                    className="rounded-lg border border-slate-800 bg-slate-900 p-4 flex gap-4"
                  >
                    <span className="text-slate-600 text-sm w-5 shrink-0">{idx + 1}.</span>
                    <div className="flex-1 space-y-2">
                      <p className="text-xs text-amber-500">
                        {TYPE_LABELS[q.subGameType]} · {q.maxPoints} poin
                      </p>
                      <p className="text-sm text-white whitespace-pre-line">{q.content}</p>
                      <QuestionOptions question={q} />
                      {q.explanation && (
                        <p className="text-xs text-slate-500 italic">{q.explanation}</p>
                      )}
                    </div>
                    <form action={deleteQuestion}>
                      <input type="hidden" name="id" value={q.id} />
                      <button
                        type="submit"
                        className="text-red-500 hover:text-red-400 text-xs shrink-0"
                      >
                        Hapus
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function QuestionOptions({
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
