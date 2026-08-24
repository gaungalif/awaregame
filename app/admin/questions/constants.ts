import type { SubGameType } from "@/app/generated/prisma/client";

export const LEVEL_LABELS: Record<string, string> = {
  QUIZ_1: "Quiz Level 1 — Basic & History",
  QUIZ_2: "Quiz Level 2 — Ecosystem & Asset Analysis",
  QUIZ_3: "Quiz Level 3 — Risk Management & Decision Making",
  DAILY: "Daily Challenge",
};

export const TYPE_LABELS: Record<SubGameType, string> = {
  MCQ: "Pilihan Ganda",
  TRUE_FALSE: "Benar / Salah",
  DECISION_SCENARIO: "Decision Scenario",
  DRAG_MATCH: "Drag & Match",
  MITOS_FAKTA: "Mitos vs Fakta",
};
