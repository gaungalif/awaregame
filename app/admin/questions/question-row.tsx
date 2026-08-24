"use client";

import { useState } from "react";
import type { SubGameType } from "@/app/generated/prisma/client";
import { TYPE_LABELS } from "./constants";
import { QuestionOptions } from "./question-options";
import QuestionForm from "./question-form";

interface QuestionData {
  id: string;
  level: string;
  subGameType: SubGameType;
  content: string;
  options: unknown;
  correctAnswer: string | null;
  explanation: string | null;
  maxPoints: number;
}

interface Props {
  question: QuestionData;
  index: number;
  answerCount: number;
  deleteQuestion: (formData: FormData) => void;
  editQuestion: (formData: FormData) => void;
}

export default function QuestionRow({ question: q, index, answerCount, deleteQuestion, editQuestion }: Props) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <QuestionForm
        createQuestion={editQuestion}
        initialValues={q}
        onDone={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4 flex gap-4">
      <span className="text-slate-600 text-sm w-5 shrink-0">{index + 1}.</span>
      <div className="flex-1 space-y-2">
        <p className="text-xs text-amber-500">
          {TYPE_LABELS[q.subGameType]} · {q.maxPoints} poin
          {answerCount > 0 && <span className="text-slate-500"> · {answerCount} jawaban</span>}
        </p>
        <p className="text-sm text-white whitespace-pre-line">{q.content}</p>
        <QuestionOptions question={q} />
        {q.explanation && <p className="text-xs text-slate-500 italic">{q.explanation}</p>}
      </div>
      <div className="flex flex-col gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="text-amber-500 hover:text-amber-400 text-xs"
        >
          Edit
        </button>
        <form action={deleteQuestion}>
          <input type="hidden" name="id" value={q.id} />
          <button type="submit" className="text-red-500 hover:text-red-400 text-xs">
            Hapus
          </button>
        </form>
      </div>
    </div>
  );
}
