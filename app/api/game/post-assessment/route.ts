import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getScoreCategory } from "@/lib/utils";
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

  const { category } = getScoreCategory(gameSession.totalScore);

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
