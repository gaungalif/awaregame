import { prisma } from "@/lib/prisma";

const STATUS_LABEL: Record<string, string> = {
  IN_PROGRESS: "Berlangsung",
  COMPLETED: "Selesai",
  ABANDONED: "Ditinggalkan",
};

export default async function AdminResultsPage() {
  const sessions = await prisma.gameSession.findMany({
    include: {
      user: { select: { name: true, email: true } },
      levelProgress: { select: { level: true, status: true, score: true } },
    },
    orderBy: { startedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Hasil & Skor</h1>
        <div className="flex items-center gap-4">
          <span className="text-slate-400 text-sm">{sessions.length} sesi</span>
          <a
            href="/api/admin/results/export"
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-lg text-sm transition-colors"
          >
            Download CSV
          </a>
        </div>
      </div>

      {sessions.length === 0 ? (
        <p className="text-slate-500 text-sm">Belum ada sesi game.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-left">
                <th className="px-4 py-3 font-medium">Responden</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-center">Total</th>
                <th className="px-4 py-3 font-medium text-center">L1</th>
                <th className="px-4 py-3 font-medium text-center">L2</th>
                <th className="px-4 py-3 font-medium text-center">L3</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Mulai</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s, i) => {
                const scoreOf = (lvl: string) =>
                  s.levelProgress.find((lp) => lp.level === lvl)?.score ?? "—";
                return (
                  <tr
                    key={s.id}
                    className={`border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors ${
                      i % 2 === 0 ? "bg-slate-900" : "bg-slate-950"
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="text-white font-medium">{s.user.name ?? "—"}</p>
                      <p className="text-slate-500 text-xs">{s.user.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          s.status === "COMPLETED"
                            ? "bg-green-900 text-green-300"
                            : s.status === "IN_PROGRESS"
                            ? "bg-blue-900 text-blue-300"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {STATUS_LABEL[s.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-amber-400">
                      {s.totalScore}
                    </td>
                    <td className="px-4 py-3 text-center text-slate-300">{scoreOf("QUIZ_1")}</td>
                    <td className="px-4 py-3 text-center text-slate-300">{scoreOf("QUIZ_2")}</td>
                    <td className="px-4 py-3 text-center text-slate-300">{scoreOf("QUIZ_3")}</td>
                    <td className="px-4 py-3 text-slate-300 text-xs">{s.category ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {new Date(s.startedAt).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
