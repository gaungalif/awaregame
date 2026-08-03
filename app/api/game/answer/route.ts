import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { scoreDragMatch, type DragMatchPair } from "@/lib/scoring";
import type { GameLevel } from "@/app/generated/prisma/client";

interface DecisionOption {
  text: string;
  score: number;
  feedback: string;
}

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

  let isCorrect: boolean | null = null;
  let scoreDelta = 0;
  let extra: Record<string, unknown> = {};

  if (isTimeout) {
    isCorrect = null;
    scoreDelta = 0;
  } else if (question.subGameType === "DECISION_SCENARIO") {
    const options = question.options as unknown as DecisionOption[];
    const chosen = options.find((o) => o.text === selectedAnswer);
    const best = options.find((o) => o.score === question.maxPoints);
    scoreDelta = chosen?.score ?? 0;
    isCorrect = scoreDelta === question.maxPoints;
    extra = {
      chosenFeedback: chosen?.feedback ?? null,
      bestChoiceText: best?.text ?? null,
    };
  } else if (question.subGameType === "DRAG_MATCH") {
    const correctPairs = question.options as unknown as DragMatchPair[];
    let userPairs: DragMatchPair[] = [];
    try {
      userPairs = JSON.parse(selectedAnswer) as DragMatchPair[];
    } catch {
      userPairs = [];
    }
    const result = scoreDragMatch(correctPairs, userPairs, question.maxPoints);
    scoreDelta = result.points;
    isCorrect = result.correctCount === result.total;
    extra = {
      correctPairs,
      correctCount: result.correctCount,
      totalPairs: result.total,
    };
  } else {
    // MCQ / TRUE_FALSE / MITOS_FAKTA
    isCorrect = selectedAnswer === question.correctAnswer;
    scoreDelta = isCorrect ? question.maxPoints : 0;
    extra = {
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
    };
  }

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
        pointsEarned: scoreDelta,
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
    subGameType: question.subGameType,
    isCorrect,
    scoreDelta,
    maxPoints: question.maxPoints,
    gainedImmunity: gainedImmunity > 0,
    newCombo,
    ...extra,
  });
}
