"use client";

import { useTransition } from "react";

export default function ReseedButton({
  reseedQuestionBank,
}: {
  reseedQuestionBank: () => Promise<void>;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      onClick={() => {
        if (!confirm("Hapus semua soal Level 1/2/3 & Daily, lalu ganti dengan bank soal A.W.A.R.E terbaru?")) return;
        startTransition(() => reseedQuestionBank());
      }}
      disabled={pending}
      className="px-4 py-2 text-xs bg-red-900/40 hover:bg-red-900/60 text-red-300 border border-red-800 rounded-lg font-medium transition-colors disabled:opacity-50"
    >
      {pending ? "Mereset..." : "🔄 Reseed dari Bank Soal Terbaru"}
    </button>
  );
}
