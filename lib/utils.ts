import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getScoreCategory(score: number): {
  category: string;
  description: string;
} {
  if (score >= 80) {
    return {
      category: "Tinggi Literasi & Rendah FOMO",
      description:
        "Kamu memiliki pemahaman yang baik tentang cryptocurrency dan mampu mengendalikan FOMO.",
    };
  } else if (score >= 60) {
    return {
      category: "Cukup",
      description:
        "Pemahaman kamu cukup baik, namun masih ada ruang untuk meningkatkan literasi keuangan digitalmu.",
    };
  } else {
    return {
      category: "Risiko FOMO Tinggi",
      description:
        "Kamu perlu meningkatkan literasi keuangan digital untuk mengurangi risiko FOMO dalam berinvestasi.",
    };
  }
}
