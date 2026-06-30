import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { gameSessionId, answers } = await req.json() as {
    gameSessionId: string;
    answers: Record<string, string>;
  };

  const gameSession = await prisma.gameSession.findUnique({
    where: { id: gameSessionId, userId: session.user.id },
  });
  if (!gameSession) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.preAssessmentAnswer.createMany({
    data: Object.entries(answers).map(([assessmentQuestionId, answer]) => ({
      gameSessionId,
      assessmentQuestionId,
      answer,
    })),
    skipDuplicates: true,
  });

  return NextResponse.json({ ok: true });
}
