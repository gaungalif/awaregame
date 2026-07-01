import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import GameplayClient from "./client";
import type { GameLevel } from "@/app/generated/prisma/client";

const LEVEL_MAP: Record<string, GameLevel> = {
  quiz_1: "QUIZ_1",
  quiz_2: "QUIZ_2",
  quiz_3: "QUIZ_3",
  memory: "MEMORY",
  daily: "DAILY",
};

export default async function PlayPage({
  params,
}: {
  params: Promise<{ level: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { level: levelSlug } = await params;
  const gameLevel = LEVEL_MAP[levelSlug];
  if (!gameLevel) redirect("/game/dashboard");

  const gameSession = await prisma.gameSession.findFirst({
    where: { userId: session.user.id, status: "IN_PROGRESS" },
    include: { levelProgress: { where: { level: gameLevel } } },
    orderBy: { startedAt: "desc" },
  });

  if (!gameSession) redirect("/game/pre-assessment");

  const levelProgress = gameSession.levelProgress[0] ?? null;
  if (levelProgress?.status === "COMPLETED") redirect("/game/dashboard");

  const resumeIndex = levelProgress?.currentQuestionIndex ?? 0;

  const questions = await prisma.question.findMany({
    where: { level: gameLevel, isActive: true },
    orderBy: { orderIndex: "asc" },
    skip: resumeIndex,
  });

  if (questions.length === 0) redirect("/game/dashboard");

  return (
    <GameplayClient
      questions={questions.map((q: { id: string; content: string; options: unknown; correctAnswer: string; explanation: string | null }) => ({
        id: q.id,
        content: q.content,
        options: Array.isArray(q.options) ? q.options as string[] : JSON.parse(q.options as string),
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      }))}
      gameSessionId={gameSession.id}
      level={gameLevel}
      initialScore={gameSession.totalScore}
      initialImmunity={levelProgress?.immunityCount ?? 0}
      initialCombo={levelProgress?.comboCount ?? 0}
    />
  );
}
