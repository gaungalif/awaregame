import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getScoreCategory } from "@/lib/utils";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function ResultPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const gameSession = await prisma.gameSession.findFirst({
    where: { userId: session.user.id },
    orderBy: { startedAt: "desc" },
  });

  if (!gameSession) redirect("/game/dashboard");

  const { category, description } = getScoreCategory(gameSession.totalScore);

  return (
    <div className="space-y-8 text-center">
      <div>
        <p className="text-slate-400 text-sm">Hasil Akhir</p>
        <h1 className="text-5xl font-bold text-amber-400 mt-2">
          {gameSession.totalScore}
        </h1>
        <p className="text-slate-300 text-lg">poin</p>
      </div>

      <div className="rounded-xl border border-slate-700 bg-slate-800 p-6 text-left space-y-3">
        <p className="text-slate-400 text-sm">Kategori Literasi</p>
        <p className="text-xl font-bold text-white">{category}</p>
        <p className="text-slate-400 leading-relaxed">{description}</p>
      </div>

      <div className="rounded-xl border border-blue-800 bg-blue-900/20 p-6 text-left space-y-2">
        <p className="text-blue-400 font-semibold text-sm">Rekomendasi</p>
        <p className="text-slate-300 text-sm leading-relaxed">
          {gameSession.totalScore >= 80
            ? "Pertahankan literasi keuanganmu dan bantu orang sekitarmu memahami risiko investasi crypto."
            : gameSession.totalScore >= 60
            ? "Pelajari lebih dalam tentang analisis fundamental sebelum berinvestasi di crypto."
            : "Mulailah dari dasar — pelajari cara kerja blockchain, risiko volatilitas, dan hindari keputusan investasi berdasarkan tren media sosial."}
        </p>
      </div>

      <Link
        href="/game/post-assessment"
        className="inline-block w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl transition-colors"
      >
        Isi Post-Assessment →
      </Link>
    </div>
  );
}
