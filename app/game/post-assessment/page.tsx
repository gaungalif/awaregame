import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import PostAssessmentClient from "./client";

export default async function PostAssessmentPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const gameSession = await prisma.gameSession.findFirst({
    where: { userId: session.user.id },
    include: { postAssessmentAnswers: true },
    orderBy: { startedAt: "desc" },
  });

  if (!gameSession) redirect("/game/dashboard");
  if (gameSession.postAssessmentAnswers.length > 0) redirect("/game/done");

  const questions = await prisma.assessmentQuestion.findMany({
    where: { type: "POST", isActive: true },
    orderBy: { orderIndex: "asc" },
  });

  return (
    <PostAssessmentClient
      questions={questions}
      gameSessionId={gameSession.id}
    />
  );
}
