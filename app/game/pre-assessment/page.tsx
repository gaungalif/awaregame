import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import PreAssessmentClient from "./client";

export default async function PreAssessmentPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // Cek apakah sudah ada game session aktif dengan pre-assessment selesai
  const existingSession = await prisma.gameSession.findFirst({
    where: { userId: session.user.id, status: "IN_PROGRESS" },
    include: { preAssessmentAnswers: true },
    orderBy: { startedAt: "desc" },
  });

  if (existingSession && existingSession.preAssessmentAnswers.length > 0) {
    redirect("/game/dashboard");
  }

  const questions = await prisma.assessmentQuestion.findMany({
    where: { type: "PRE", isActive: true },
    orderBy: { orderIndex: "asc" },
  });

  const userId = session.user.id;
  if (!userId) redirect("/login");

  const gameSessionId =
    existingSession?.id ??
    (
      await prisma.gameSession.create({
        data: { userId },
      })
    ).id;

  return (
    <PreAssessmentClient
      questions={questions}
      gameSessionId={gameSessionId}
    />
  );
}
