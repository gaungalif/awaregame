import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getLiteracyTier, percentageFromLevelScores } from "@/lib/scoring";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { gameSessionId, answers } = await req.json() as {
    gameSessionId: string;
    answers: Record<string, number>;
  };

  const gameSession = await prisma.gameSession.findUnique({
    where: { id: gameSessionId, userId: session.user.id },
  });
  if (!gameSession) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const levelProgress = await prisma.levelProgress.findMany({
    where: { gameSessionId, level: { in: ["QUIZ_1", "QUIZ_2", "QUIZ_3"] } },
  });
  const percentage = percentageFromLevelScores(levelProgress.map((lp) => lp.score));
  const { category } = getLiteracyTier(percentage);

  await prisma.$transaction([
    prisma.postAssessmentAnswer.createMany({
      data: Object.entries(answers).map(([assessmentQuestionId, likertValue]) => ({
        gameSessionId,
        assessmentQuestionId,
        likertValue,
      })),
      skipDuplicates: true,
    }),
    prisma.gameSession.update({
      where: { id: gameSessionId },
      data: { status: "COMPLETED", category, completedAt: new Date() },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
