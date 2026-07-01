import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function setDailyChallenge(formData: FormData) {
  "use server";
  const questionId = formData.get("questionId") as string;
  const date = formData.get("date") as string;

  await prisma.dailyChallenge.upsert({
    where: { challengeDate: new Date(date) },
    update: { questionId },
    create: { questionId, challengeDate: new Date(date) },
  });

  revalidatePath("/admin/daily-challenge");
}

async function deleteDailyChallenge(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  await prisma.dailyChallenge.delete({ where: { id } });
  revalidatePath("/admin/daily-challenge");
}

export default async function AdminDailyChallengePanel() {
  const [challenges, questions] = await Promise.all([
    prisma.dailyChallenge.findMany({
      include: { question: true },
      orderBy: { challengeDate: "desc" },
    }),
    prisma.question.findMany({
      where: { level: "DAILY", isActive: true },
      orderBy: { orderIndex: "asc" },
    }),
  ]);

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Daily Challenge</h1>
        <span className="text-slate-400 text-sm">{challenges.length} jadwal terset</span>
      </div>

      <form
        action={setDailyChallenge}
        className="rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4"
      >
        <h2 className="font-semibold text-lg">Set Soal Harian</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Tanggal</label>
            <input
              type="date"
              name="date"
              required
              defaultValue={today}
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Soal</label>
            <select
              name="questionId"
              required
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
            >
              <option value="">— Pilih soal —</option>
              {questions.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.content.length > 60 ? q.content.slice(0, 60) + "..." : q.content}
                </option>
              ))}
            </select>
          </div>
        </div>

        {questions.length === 0 && (
          <p className="text-amber-400 text-sm">
            Belum ada soal DAILY. Tambahkan dulu di halaman Soal Quiz → Level Daily Challenge.
          </p>
        )}

        <button
          type="submit"
          disabled={questions.length === 0}
          className="px-6 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-900 font-bold rounded-lg transition-colors"
        >
          Simpan
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="font-semibold text-lg">Jadwal</h2>
        {challenges.length === 0 ? (
          <p className="text-slate-600 text-sm">Belum ada jadwal daily challenge.</p>
        ) : (
          challenges.map((c) => (
            <div
              key={c.id}
              className="rounded-lg border border-slate-800 bg-slate-900 p-4 flex items-center gap-4"
            >
              <span className="text-amber-400 font-mono text-sm w-28 shrink-0">
                {new Date(c.challengeDate).toLocaleDateString("id-ID", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              <p className="flex-1 text-sm text-white">{c.question.content}</p>
              <form action={deleteDailyChallenge}>
                <input type="hidden" name="id" value={c.id} />
                <button type="submit" className="text-red-500 hover:text-red-400 text-xs">
                  Hapus
                </button>
              </form>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
