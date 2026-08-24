import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { maxPointsFor } from "@/lib/scoring";
import { level1Questions, level2Questions, level3Questions, dailyQuestion } from "@/lib/question-bank";
import { revalidatePath } from "next/cache";
import type { GameLevel, SubGameType, Prisma } from "@/app/generated/prisma/client";
import QuestionForm from "./question-form";
import ReseedButton from "./reseed-button";
import QuestionRow from "./question-row";
import { LEVEL_LABELS, TYPE_LABELS } from "./constants";

interface DecisionOption {
  text: string;
  score: number;
  feedback: string;
}

interface DragMatchPair {
  term: string;
  definition: string;
}

function buildQuestionData(formData: FormData, level: GameLevel, subGameType: SubGameType) {
  const content = formData.get("content") as string;
  const maxPoints = maxPointsFor(level, subGameType);

  if (subGameType === "MCQ") {
    const opts = [
      formData.get("mcqOptA") as string,
      formData.get("mcqOptB") as string,
      formData.get("mcqOptC") as string,
      formData.get("mcqOptD") as string,
    ];
    const correctIndex = Number(formData.get("mcqCorrect"));
    return {
      level,
      subGameType,
      content,
      options: opts,
      correctAnswer: opts[correctIndex],
      explanation: (formData.get("explanation") as string) || null,
      maxPoints,
    };
  }
  if (subGameType === "TRUE_FALSE") {
    return {
      level,
      subGameType,
      content,
      options: ["BENAR", "SALAH"],
      correctAnswer: formData.get("tfCorrect") as string,
      explanation: (formData.get("explanation") as string) || null,
      maxPoints,
    };
  }
  if (subGameType === "MITOS_FAKTA") {
    return {
      level,
      subGameType,
      content,
      options: ["FAKTA", "MITOS"],
      correctAnswer: formData.get("mfCorrect") as string,
      explanation: (formData.get("explanation") as string) || null,
      maxPoints,
    };
  }
  if (subGameType === "DECISION_SCENARIO") {
    const bestIndex = Number(formData.get("decisionBest"));
    const options: DecisionOption[] = [0, 1, 2].map((i) => ({
      text: formData.get(`decisionText${i}`) as string,
      feedback: formData.get(`decisionFeedback${i}`) as string,
      score: i === bestIndex ? maxPoints : 0,
    }));
    return {
      level,
      subGameType,
      content,
      options: options as unknown as Prisma.InputJsonValue,
      correctAnswer: null,
      explanation: null,
      maxPoints,
    };
  }
  // DRAG_MATCH
  const options: DragMatchPair[] = [0, 1, 2, 3].map((i) => ({
    term: formData.get(`pairTerm${i}`) as string,
    definition: formData.get(`pairDef${i}`) as string,
  }));
  return {
    level,
    subGameType,
    content,
    options: options as unknown as Prisma.InputJsonValue,
    correctAnswer: null,
    explanation: null,
    maxPoints,
  };
}

async function createQuestion(formData: FormData) {
  "use server";
  const level = formData.get("level") as GameLevel;
  const subGameType = formData.get("subGameType") as SubGameType;
  const count = await prisma.question.count({ where: { level } });

  await prisma.question.create({
    data: { ...buildQuestionData(formData, level, subGameType), orderIndex: count + 1 },
  });

  revalidatePath("/admin/questions");
}

async function deleteQuestion(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  await prisma.question.delete({ where: { id } });
  revalidatePath("/admin/questions");
}

/**
 * Mengganti isi soal tanpa mengubah baris lama: soal lama diarsipkan (isActive:
 * false), lalu baris baru dibuat menempati orderIndex yang sama. GameAnswer
 * peserta yang sudah ada tetap menunjuk ke baris lama — isinya tidak pernah
 * berubah demi integritas data riset.
 */
async function editQuestion(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  const level = formData.get("level") as GameLevel;
  const subGameType = formData.get("subGameType") as SubGameType;

  const old = await prisma.question.findUniqueOrThrow({ where: { id } });

  await prisma.$transaction([
    prisma.question.update({ where: { id }, data: { isActive: false } }),
    prisma.question.create({
      data: { ...buildQuestionData(formData, level, subGameType), orderIndex: old.orderIndex },
    }),
  ]);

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
    include: { _count: { select: { gameAnswers: true } } },
    orderBy: [{ level: "asc" }, { orderIndex: "asc" }],
  });

  const active = questions.filter((q) => q.isActive);
  const archived = questions
    .filter((q) => !q.isActive)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const grouped = active.reduce(
    (acc, q) => {
      if (!acc[q.level]) acc[q.level] = [];
      acc[q.level].push(q);
      return acc;
    },
    {} as Record<string, typeof active>
  );

  const groupedArchived = archived.reduce(
    (acc, q) => {
      if (!acc[q.level]) acc[q.level] = [];
      acc[q.level].push(q);
      return acc;
    },
    {} as Record<string, typeof archived>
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
                  <QuestionRow
                    key={q.id}
                    question={q}
                    index={idx}
                    answerCount={q._count.gameAnswers}
                    deleteQuestion={deleteQuestion}
                    editQuestion={editQuestion}
                  />
                ))}
              </div>
            )}

            {(groupedArchived[level]?.length ?? 0) > 0 && (
              <details className="text-sm">
                <summary className="cursor-pointer text-slate-500 hover:text-slate-400">
                  Riwayat soal yang sudah diganti ({groupedArchived[level].length})
                </summary>
                <div className="space-y-2 mt-2">
                  {groupedArchived[level].map((q) => (
                    <div
                      key={q.id}
                      className="rounded-lg border border-slate-800/60 bg-slate-900/40 p-4 space-y-1"
                    >
                      <p className="text-xs text-slate-600">
                        {TYPE_LABELS[q.subGameType]} · {q._count.gameAnswers} jawaban historis
                      </p>
                      <p className="text-sm text-slate-400 whitespace-pre-line">{q.content}</p>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        );
      })}
    </div>
  );
}
