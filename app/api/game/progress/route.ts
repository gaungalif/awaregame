import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import type { GameLevel } from "@/app/generated/prisma/client";

// Tandai level selesai dan reset immunity untuk level berikutnya
export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { gameSessionId, level } = await req.json() as {
    gameSessionId: string;
    level: GameLevel;
  };

  await prisma.levelProgress.updateMany({
    where: {
      gameSessionId,
      level,
      gameSession: { userId: session.user.id },
    },
    data: { status: "COMPLETED" },
  });

  return NextResponse.json({ ok: true });
}
