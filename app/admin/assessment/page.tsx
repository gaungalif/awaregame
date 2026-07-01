import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { AssessmentType } from "@/app/generated/prisma/client";

const TYPE_LABELS: Record<AssessmentType, string> = {
  PRE: "Pre-Assessment (Skala FOMO)",
  POST: "Post-Assessment (Likert)",
};

async function createAssessmentQuestion(formData: FormData) {
  "use server";
  const type = formData.get("type") as AssessmentType;
  const content = formData.get("content") as string;

  const count = await prisma.assessmentQuestion.count({ where: { type } });

  await prisma.assessmentQuestion.create({
    data: { type, content, orderIndex: count + 1 },
  });

  revalidatePath("/admin/assessment");
}

async function deleteAssessmentQuestion(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  await prisma.assessmentQuestion.delete({ where: { id } });
  revalidatePath("/admin/assessment");
}

export default async function AdminAssessmentPage() {
  const questions = await prisma.assessmentQuestion.findMany({
    orderBy: [{ type: "asc" }, { orderIndex: "asc" }],
  });

  const grouped = questions.reduce(
    (acc, q) => {
      if (!acc[q.type]) acc[q.type] = [];
      acc[q.type].push(q);
      return acc;
    },
    {} as Record<string, typeof questions>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Soal Pre/Post Assessment</h1>
        <div className="flex gap-3 text-sm text-slate-400">
          {Object.entries(TYPE_LABELS).map(([key, label]) => (
            <span key={key}>
              <span className="text-white font-bold">{grouped[key]?.length ?? 0}</span> {key}
            </span>
          ))}
        </div>
      </div>

      <form
        action={createAssessmentQuestion}
        className="rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4"
      >
        <h2 className="font-semibold text-lg">Tambah Soal</h2>

        <div>
          <label className="block text-sm text-slate-400 mb-1">Tipe</label>
          <select
            name="type"
            required
            className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
          >
            {Object.entries(TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-slate-400 mb-1">Pernyataan</label>
          <textarea
            name="content"
            required
            rows={2}
            placeholder="Tulis pernyataan Likert di sini..."
            className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-lg transition-colors"
        >
          Tambah Soal
        </button>
      </form>

      {Object.entries(TYPE_LABELS).map(([type, label]) => {
        const qs = grouped[type] ?? [];
        return (
          <div key={type} className="space-y-3">
            <h2 className="font-semibold text-amber-400">
              {label} <span className="text-slate-500 text-sm font-normal">({qs.length} soal)</span>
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
                    <p className="flex-1 text-sm text-white">{q.content}</p>
                    <form action={deleteAssessmentQuestion}>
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
