import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { LevelProgress } from "@/app/generated/prisma/client";

const LEVELS = [
  {
    id: "QUIZ_1",
    label: "Quiz Level 1",
    desc: "Basic Crypto",
    emoji: "🟡",
    order: 1,
  },
  {
    id: "QUIZ_2",
    label: "Quiz Level 2",
    desc: "Literasi Keuangan Digital",
    emoji: "🟠",
    order: 2,
  },
  {
    id: "QUIZ_3",
    label: "Quiz Level 3",
    desc: "Simulasi FOMO",
    emoji: "🔴",
    order: 3,
  },
  {
    id: "MEMORY",
    label: "Memory Game",
    desc: "Pasangkan kartu crypto",
    emoji: "🧩",
    order: 4,
  },
  {
    id: "DAILY",
    label: "Daily Challenge",
    desc: "Tantangan hari ini",
    emoji: "⚡",
    order: 5,
  },
] as const;

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const gameSession = await prisma.gameSession.findFirst({
    where: { userId: session.user.id, status: "IN_PROGRESS" },
    include: { levelProgress: true },
    orderBy: { startedAt: "desc" },
  });

  const completedLevels = new Set(
    gameSession?.levelProgress
      .filter((lp: LevelProgress) => lp.status === "COMPLETED")
      .map((lp: LevelProgress) => lp.level) ?? []
  );

  const totalScore = gameSession?.totalScore ?? 0;

  function isUnlocked() {
    return true;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard Game</h1>
        <p className="text-slate-400 mt-1">Skor saat ini: <span className="text-amber-400 font-bold">{totalScore} poin</span></p>
      </div>

      <div className="grid gap-3">
        {LEVELS.map((level) => {
          const completed = completedLevels.has(level.id);
          const unlocked = isUnlocked();
          const progress = gameSession?.levelProgress.find(
            (lp: LevelProgress) => lp.level === level.id
          );

          return (
            <div
              key={level.id}
              className={`rounded-xl border p-4 flex items-center justify-between transition-colors ${
                completed
                  ? "border-green-700 bg-green-900/20"
                  : unlocked
                  ? "border-slate-700 bg-slate-800 hover:border-amber-500"
                  : "border-slate-800 bg-slate-900 opacity-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{level.emoji}</span>
                <div>
                  <p className="font-semibold">{level.label}</p>
                  <p className="text-sm text-slate-400">{level.desc}</p>
                  {progress && !completed && (
                    <p className="text-xs text-amber-400 mt-1">
                      Dilanjutkan dari soal {progress.currentQuestionIndex + 1}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                {completed ? (
                  <div className="text-right">
                    <p className="text-green-400 text-sm font-medium">✓ Selesai</p>
                    <p className="text-amber-400 text-xs font-bold">{progress?.score ?? 0} poin</p>
                  </div>
                ) : unlocked ? (
                  <Link
                    href={`/game/play/${level.id.toLowerCase()}`}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-lg text-sm transition-colors"
                  >
                    {progress ? "Lanjut" : "Mulai"}
                  </Link>
                ) : (
                  <span className="text-slate-600 text-sm">🔒 Terkunci</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {completedLevels.has("QUIZ_1") &&
        completedLevels.has("QUIZ_2") &&
        completedLevels.has("QUIZ_3") && (
        <div className="rounded-xl border border-amber-700 bg-amber-900/20 p-4 text-center">
          <p className="text-amber-400 font-semibold">Semua level selesai!</p>
          <Link
            href="/game/result"
            className="inline-block mt-3 px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-lg transition-colors"
          >
            Lihat Hasil & Analisis →
          </Link>
        </div>
      )}
    </div>
  );
}
