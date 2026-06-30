import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import type { GameLevel } from "@/app/generated/prisma/client";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const {
    gameSessionId,
    questionId,
    level,
    selectedAnswer,
    timeTakenMs,
  } = await req.json() as {
    gameSessionId: string;
    questionId: string;
    level: GameLevel;
    selectedAnswer: string | null;
    timeTakenMs: number;
  };

  const [gameSession, question] = await Promise.all([
    prisma.gameSession.findUnique({
      where: { id: gameSessionId, userId: session.user.id },
    }),
    prisma.question.findUnique({ where: { id: questionId } }),
  ]);

  if (!gameSession || !question) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const isTimeout = selectedAnswer === null;
  const isCorrect = isTimeout ? null : selectedAnswer === question.correctAnswer;

  // +10 benar, -5 salah, 0 timeout
  const scoreDelta = isTimeout ? 0 : isCorrect ? 10 : -5;

  const levelProgress = await prisma.levelProgress.findUnique({
    where: { gameSessionId_level: { gameSessionId, level } },
  });

  const currentCombo = levelProgress?.comboCount ?? 0;
  const newCombo = isCorrect ? currentCombo + 1 : 0;
  const gainedImmunity = newCombo > 0 && newCombo % 3 === 0 ? 1 : 0;

  await prisma.$transaction([
    prisma.gameAnswer.create({
      data: {
        gameSessionId,
        questionId,
        level,
        selectedAnswer,
        isCorrect,
        timeTakenMs,
      },
    }),
    prisma.levelProgress.upsert({
      where: { gameSessionId_level: { gameSessionId, level } },
      create: {
        gameSessionId,
        level,
        status: "IN_PROGRESS",
        currentQuestionIndex: 1,
        score: Math.max(0, scoreDelta),
        comboCount: newCombo,
        immunityCount: gainedImmunity,
      },
      update: {
        currentQuestionIndex: { increment: 1 },
        score: { increment: scoreDelta },
        comboCount: newCombo,
        immunityCount: { increment: gainedImmunity },
        status: "IN_PROGRESS",
      },
    }),
    prisma.gameSession.update({
      where: { id: gameSessionId },
      data: { totalScore: { increment: scoreDelta } },
    }),
  ]);

  return NextResponse.json({
    isCorrect,
    scoreDelta,
    gainedImmunity: gainedImmunity > 0,
    newCombo,
    correctAnswer: question.correctAnswer,
    explanation: question.explanation,
  });
}
