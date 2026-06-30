import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const [totalUsers, totalSessions, completedSessions, avgScore] =
    await Promise.all([
      prisma.user.count({ where: { role: "USER" } }),
      prisma.gameSession.count(),
      prisma.gameSession.count({ where: { status: "COMPLETED" } }),
      prisma.gameSession
        .aggregate({
          where: { status: "COMPLETED" },
          _avg: { totalScore: true },
        })
        .then((r: { _avg: { totalScore: number | null } }) => Math.round(r._avg.totalScore ?? 0)),
    ]);

  const categoryDistribution = await prisma.gameSession.groupBy({
    by: ["category"],
    where: { status: "COMPLETED", category: { not: null } },
    _count: true,
  });

  const STATS = [
    { label: "Total Responden", value: totalUsers },
    { label: "Total Sesi Game", value: totalSessions },
    { label: "Sesi Selesai", value: completedSessions },
    { label: "Rata-rata Skor", value: `${avgScore} poin` },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5"
          >
            <p className="text-slate-400 text-sm">{s.label}</p>
            <p className="text-3xl font-bold text-white mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-4">
        <h2 className="font-semibold text-lg">Distribusi Kategori Literasi</h2>
        {categoryDistribution.length === 0 ? (
          <p className="text-slate-500 text-sm">Belum ada data.</p>
        ) : (
          <div className="space-y-3">
            {categoryDistribution.map((c: { category: string | null; _count: number }) => (
              <div key={c.category} className="flex justify-between items-center">
                <span className="text-slate-300 text-sm">{c.category}</span>
                <span className="font-bold text-amber-400">{c._count} responden</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6">
        <p className="text-slate-400 text-sm font-medium">AI Insights</p>
        <p className="text-slate-500 text-sm mt-2">
          Fitur AI Insights akan tersedia setelah minimal 10 responden menyelesaikan game.
        </p>
      </div>
    </div>
  );
}
