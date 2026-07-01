import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { GameLevel } from "@/app/generated/prisma/client";

const LEVEL_LABELS: Record<string, string> = {
  QUIZ_1: "Quiz Level 1 — Basic Crypto",
  QUIZ_2: "Quiz Level 2 — Literasi Keuangan Digital",
  QUIZ_3: "Quiz Level 3 — Simulasi FOMO",
  DAILY: "Daily Challenge",
};

async function createQuestion(formData: FormData) {
  "use server";
  const level = formData.get("level") as GameLevel;
  const content = formData.get("content") as string;
  const opts = [
    formData.get("optA") as string,
    formData.get("optB") as string,
    formData.get("optC") as string,
    formData.get("optD") as string,
  ];
  const correctIndex = Number(formData.get("correct"));
  const explanation = (formData.get("explanation") as string) || null;

  const count = await prisma.question.count({ where: { level } });

  await prisma.question.create({
    data: {
      level,
      content,
      options: opts,
      correctAnswer: opts[correctIndex],
      explanation,
      orderIndex: count + 1,
    },
  });

  revalidatePath("/admin/questions");
}

async function deleteQuestion(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  await prisma.question.delete({ where: { id } });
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
        <div className="flex gap-3 text-sm text-slate-400">
          {Object.entries(LEVEL_LABELS).map(([key, label]) => (
            <span key={key}>
              <span className="text-white font-bold">{totalByLevel[key] ?? 0}</span> {key}
            </span>
          ))}
        </div>
      </div>

      {/* Add Question Form */}
      <form
        action={createQuestion}
        className="rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4"
      >
        <h2 className="font-semibold text-lg">Tambah Soal</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Level</label>
            <select
              name="level"
              required
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
            >
              {Object.entries(LEVEL_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm text-slate-400 mb-1">Pertanyaan</label>
          <textarea
            name="content"
            required
            rows={2}
            placeholder="Tulis pertanyaan di sini..."
            className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {["A", "B", "C", "D"].map((letter, i) => (
            <div key={letter} className="flex items-center gap-2">
              <input
                type="radio"
                name="correct"
                value={i}
                required
                className="accent-amber-500"
              />
              <input
                type="text"
                name={`opt${letter}`}
                required
                placeholder={`Opsi ${letter}`}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-sm"
              />
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500">Pilih radio di kiri opsi untuk menandai jawaban benar</p>

        <div>
          <label className="block text-sm text-slate-400 mb-1">Penjelasan (opsional)</label>
          <textarea
            name="explanation"
            rows={2}
            placeholder="Penjelasan singkat setelah menjawab..."
            className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none text-sm"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-lg transition-colors"
        >
          Tambah Soal
        </button>
      </form>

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
                {qs.map((q, idx) => {
                  const opts = Array.isArray(q.options)
                    ? (q.options as string[])
                    : JSON.parse(q.options as string);
                  return (
                    <div
                      key={q.id}
                      className="rounded-lg border border-slate-800 bg-slate-900 p-4 flex gap-4"
                    >
                      <span className="text-slate-600 text-sm w-5 shrink-0">{idx + 1}.</span>
                      <div className="flex-1 space-y-2">
                        <p className="text-sm text-white">{q.content}</p>
                        <div className="flex flex-wrap gap-2">
                          {opts.map((opt: string) => (
                            <span
                              key={opt}
                              className={`text-xs px-2 py-1 rounded ${
                                opt === q.correctAnswer
                                  ? "bg-green-800 text-green-300 font-medium"
                                  : "bg-slate-800 text-slate-400"
                              }`}
                            >
                              {opt === q.correctAnswer ? "✓ " : ""}
                              {opt}
                            </span>
                          ))}
                        </div>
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
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
