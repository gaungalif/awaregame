"use client";

import { useState } from "react";

interface Props {
  id: string;
  content: string;
  answerCount: number;
  deleteAssessmentQuestion: (formData: FormData) => void;
  editAssessmentQuestion: (formData: FormData) => void;
}

export default function AssessmentQuestionRow({
  id,
  content,
  answerCount,
  deleteAssessmentQuestion,
  editAssessmentQuestion,
}: Props) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <form
        action={(formData) => {
          editAssessmentQuestion(formData);
          setIsEditing(false);
        }}
        className="rounded-lg border border-amber-700 bg-slate-900 p-4 space-y-2"
      >
        <input type="hidden" name="id" value={id} />
        <textarea
          name="content"
          required
          defaultValue={content}
          rows={2}
          className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500 resize-none"
        />
        {answerCount > 0 && (
          <p className="text-xs text-slate-500">
            Soal lama (dengan {answerCount} jawaban) akan diarsipkan, bukan dihapus — riwayat jawaban peserta tetap aman.
          </p>
        )}
        <div className="flex gap-2">
          <button
            type="submit"
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-900 text-xs font-bold rounded-lg transition-colors"
          >
            Simpan Perubahan
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="px-3 py-1.5 text-slate-400 hover:text-white text-xs rounded-lg transition-colors"
          >
            Batal
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4 flex gap-4 items-start">
      <p className="flex-1 text-sm text-white">{content}</p>
      {answerCount > 0 && (
        <span className="text-xs text-slate-500 shrink-0">{answerCount} jawaban</span>
      )}
      <button
        type="button"
        onClick={() => setIsEditing(true)}
        className="text-amber-500 hover:text-amber-400 text-xs shrink-0"
      >
        Edit
      </button>
      <form action={deleteAssessmentQuestion}>
        <input type="hidden" name="id" value={id} />
        <button type="submit" className="text-red-500 hover:text-red-400 text-xs shrink-0">
          Hapus
        </button>
      </form>
    </div>
  );
}
