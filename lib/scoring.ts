import type { GameLevel, SubGameType } from "@/app/generated/prisma/client";

/**
 * Per guideline "Sistem Penilaian & Pembobotan Skor A.W.A.R.E": each quiz level
 * (QUIZ_1/2/3) maxes out at 100 points, distributed across the 5 sub-game
 * categories at roughly MCQ 30% / True-False 20% / Decision Scenario 20% /
 * Drag & Match 15% / Mitos vs Fakta 15%, split evenly across however many
 * items that level has per category. Level 1 & 2 have 2 items/category
 * (10 questions total); Level 3 has 5 items/category (25 questions total).
 * Level 1/2's Drag & Match and Mitos vs Fakta values are rounded to the
 * nearest integer (7 and 8 instead of 7.5 each) so per-item scores stay
 * whole numbers while the level still totals exactly 100.
 */
const POINTS_PER_ITEM: Record<"TEN" | "TWENTY_FIVE", Record<SubGameType, number>> = {
  TEN: {
    MCQ: 15,
    TRUE_FALSE: 10,
    DECISION_SCENARIO: 10,
    DRAG_MATCH: 7,
    MITOS_FAKTA: 8,
  },
  TWENTY_FIVE: {
    MCQ: 6,
    TRUE_FALSE: 4,
    DECISION_SCENARIO: 4,
    DRAG_MATCH: 3,
    MITOS_FAKTA: 3,
  },
};

const LEVEL_BANK_SIZE: Record<GameLevel, "TEN" | "TWENTY_FIVE" | null> = {
  QUIZ_1: "TEN",
  QUIZ_2: "TEN",
  QUIZ_3: "TWENTY_FIVE",
  MEMORY: null,
  DAILY: null,
};

export const LEVEL_MAX_SCORE = 100;

/** Max points a single question is worth, given its level and sub-game type. */
export function maxPointsFor(level: GameLevel, subGameType: SubGameType): number {
  const bank = LEVEL_BANK_SIZE[level];
  if (!bank) return 10; // MEMORY/DAILY are untouched by this redesign
  return POINTS_PER_ITEM[bank][subGameType];
}

export interface DragMatchPair {
  term: string;
  definition: string;
}

/** Partial-credit scoring for Drag & Match: proportional to correctly matched pairs. */
export function scoreDragMatch(
  correctPairs: DragMatchPair[],
  userPairs: DragMatchPair[],
  maxPoints: number
): { correctCount: number; total: number; points: number } {
  const total = correctPairs.length;
  const correctCount = userPairs.filter((up) =>
    correctPairs.some((cp) => cp.term === up.term && cp.definition === up.definition)
  ).length;
  const points = total > 0 ? Math.round((correctCount / total) * maxPoints) : 0;
  return { correctCount, total, points };
}

/** Percentage across one or more completed quiz levels (each maxing at LEVEL_MAX_SCORE). */
export function percentageFromLevelScores(scores: number[]): number {
  if (scores.length === 0) return 0;
  const total = scores.reduce((sum, s) => sum + Math.max(0, s), 0);
  return (total / (LEVEL_MAX_SCORE * scores.length)) * 100;
}

export type LiteracyTier = "A" | "B" | "C" | "D";

/**
 * 4-tier literacy classification from the guideline (section 5), based on
 * percentage of total possible points across the 3 quiz levels.
 */
export function getLiteracyTier(percentage: number): {
  tier: LiteracyTier;
  category: string;
  description: string;
} {
  const pct = Math.max(0, Math.min(100, percentage));
  if (pct >= 80) {
    return {
      tier: "D",
      category: "Level D — Expert",
      description:
        "Kamu menunjukkan literasi digital komprehensif, kritis, dan siap bernavigasi di dunia Web3 secara mandiri dan aman.",
    };
  }
  if (pct >= 60) {
    return {
      tier: "C",
      category: "Level C — Tinggi",
      description:
        "Kamu memiliki pemahaman faktual yang baik dan mampu mengambil keputusan aman pada mayoritas situasi.",
    };
  }
  if (pct >= 40) {
    return {
      tier: "B",
      category: "Level B — Rendah",
      description:
        "Kamu memahami istilah dasar namun masih rentan terjebak oleh emosi FOMO dan skenario manipulatif.",
    };
  }
  return {
    tier: "A",
    category: "Level A — Pemula",
    description:
      "Kamu sangat rentan terhadap penipuan siber dan memerlukan edukasi mendasar dari tingkat awal.",
  };
}
