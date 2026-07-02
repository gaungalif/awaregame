import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

function csvEscape(value: string | number) {
  const str = String(value);
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export async function GET() {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sessions = await prisma.gameSession.findMany({
    include: {
      user: { select: { name: true, email: true } },
      levelProgress: { select: { level: true, score: true } },
    },
    orderBy: { startedAt: "desc" },
  });

  const scoreOf = (lp: typeof sessions[number]["levelProgress"], level: string) =>
    lp.find((p) => p.level === level)?.score ?? "";

  const header = [
    "Nama",
    "Email",
    "Status",
    "Total Skor",
    "Quiz 1",
    "Quiz 2",
    "Quiz 3",
    "Kategori",
    "Mulai",
    "Selesai",
  ];

  const rows = sessions.map((s) => [
    s.user.name ?? "",
    s.user.email,
    s.status,
    s.totalScore,
    scoreOf(s.levelProgress, "QUIZ_1"),
    scoreOf(s.levelProgress, "QUIZ_2"),
    scoreOf(s.levelProgress, "QUIZ_3"),
    s.category ?? "",
    s.startedAt.toISOString(),
    s.completedAt?.toISOString() ?? "",
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map(csvEscape).join(","))
    .join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hasil-game-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}
