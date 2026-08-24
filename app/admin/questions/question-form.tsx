"use client";

import { useState } from "react";
import type { SubGameType } from "@/app/generated/prisma/client";

interface DecisionOption {
  text: string;
  score: number;
  feedback: string;
}

interface DragMatchPair {
  term: string;
  definition: string;
}

interface InitialValues {
  id: string;
  level: string;
  subGameType: SubGameType;
  content: string;
  options: unknown;
  correctAnswer: string | null;
  explanation: string | null;
}

const LEVEL_LABELS: Record<string, string> = {
  QUIZ_1: "Quiz Level 1 — Basic & History",
  QUIZ_2: "Quiz Level 2 — Ecosystem & Asset Analysis",
  QUIZ_3: "Quiz Level 3 — Risk Management & Decision Making",
  DAILY: "Daily Challenge",
};

const TYPE_LABELS: Record<SubGameType, string> = {
  MCQ: "Pilihan Ganda (MCQ)",
  TRUE_FALSE: "Benar / Salah",
  DECISION_SCENARIO: "Decision Scenario",
  DRAG_MATCH: "Drag & Match",
  MITOS_FAKTA: "Mitos vs Fakta",
};

const inputClass =
  "w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-sm";

export default function QuestionForm({
  createQuestion,
  initialValues,
  onDone,
}: {
  createQuestion: (formData: FormData) => void;
  initialValues?: InitialValues;
  onDone?: () => void;
}) {
  const isEdit = !!initialValues;
  const [subGameType, setSubGameType] = useState<SubGameType>(initialValues?.subGameType ?? "MCQ");

  const mcqOptions = isEdit && subGameType === "MCQ" ? (initialValues!.options as string[]) : null;
  const decisionOptions =
    isEdit && subGameType === "DECISION_SCENARIO" ? (initialValues!.options as DecisionOption[]) : null;
  const dragPairs = isEdit && subGameType === "DRAG_MATCH" ? (initialValues!.options as DragMatchPair[]) : null;
  const bestIndex = decisionOptions?.findIndex((o) => o.score > 0) ?? -1;

  return (
    <form
      action={(formData) => {
        createQuestion(formData);
        onDone?.();
      }}
      className="rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4"
    >
      <h2 className="font-semibold text-lg">{isEdit ? "Edit Soal" : "Tambah Soal"}</h2>
      {isEdit && <input type="hidden" name="id" value={initialValues!.id} />}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-slate-400 mb-1">Level</label>
          <select name="level" required defaultValue={initialValues?.level ?? "QUIZ_1"} className={inputClass}>
            {Object.entries(LEVEL_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1">Tipe Soal</label>
          <select
            name="subGameType"
            required
            value={subGameType}
            onChange={(e) => setSubGameType(e.target.value as SubGameType)}
            className={inputClass}
          >
            {Object.entries(TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm text-slate-400 mb-1">
          {subGameType === "DECISION_SCENARIO" ? "Skenario Kasus" : subGameType === "DRAG_MATCH" ? "Instruksi" : "Pertanyaan"}
        </label>
        <textarea
          name="content"
          required
          rows={3}
          defaultValue={initialValues?.content}
          placeholder="Tulis teks soal di sini..."
          className={`${inputClass} resize-none`}
        />
      </div>

      {subGameType === "MCQ" && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-3">
            {["A", "B", "C", "D"].map((letter, i) => (
              <div key={letter} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="mcqCorrect"
                  value={i}
                  required
                  defaultChecked={mcqOptions ? mcqOptions[i] === initialValues!.correctAnswer : undefined}
                  className="accent-amber-500"
                />
                <input
                  type="text"
                  name={`mcqOpt${letter}`}
                  required
                  defaultValue={mcqOptions?.[i]}
                  placeholder={`Opsi ${letter}`}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500">Pilih radio di kiri opsi untuk menandai jawaban benar</p>
        </div>
      )}

      {subGameType === "TRUE_FALSE" && (
        <div className="flex gap-4">
          {(["BENAR", "SALAH"] as const).map((v) => (
            <label key={v} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="tfCorrect"
                value={v}
                required
                defaultChecked={isEdit && subGameType === "TRUE_FALSE" ? initialValues!.correctAnswer === v : undefined}
                className="accent-amber-500"
              />
              {v}
            </label>
          ))}
        </div>
      )}

      {subGameType === "MITOS_FAKTA" && (
        <div className="flex gap-4">
          {(["FAKTA", "MITOS"] as const).map((v) => (
            <label key={v} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="mfCorrect"
                value={v}
                required
                defaultChecked={isEdit && subGameType === "MITOS_FAKTA" ? initialValues!.correctAnswer === v : undefined}
                className="accent-amber-500"
              />
              {v}
            </label>
          ))}
        </div>
      )}

      {subGameType === "DECISION_SCENARIO" && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">Isi 3 pilihan. Tandai radio di kiri untuk pilihan terbaik (skor penuh).</p>
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-lg border border-slate-800 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="decisionBest"
                  value={i}
                  required
                  defaultChecked={decisionOptions ? bestIndex === i : undefined}
                  className="accent-amber-500"
                />
                <input
                  type="text"
                  name={`decisionText${i}`}
                  required
                  defaultValue={decisionOptions?.[i]?.text}
                  placeholder={`Teks pilihan ${i + 1}`}
                  className={inputClass}
                />
              </div>
              <input
                type="text"
                name={`decisionFeedback${i}`}
                required
                defaultValue={decisionOptions?.[i]?.feedback}
                placeholder="Feedback untuk pilihan ini"
                className={inputClass}
              />
            </div>
          ))}
        </div>
      )}

      {subGameType === "DRAG_MATCH" && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">Isi 4 pasangan istilah & definisi.</p>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="grid grid-cols-2 gap-2">
              <input
                type="text"
                name={`pairTerm${i}`}
                required
                defaultValue={dragPairs?.[i]?.term}
                placeholder={`Istilah ${i + 1}`}
                className={inputClass}
              />
              <input
                type="text"
                name={`pairDef${i}`}
                required
                defaultValue={dragPairs?.[i]?.definition}
                placeholder={`Definisi ${i + 1}`}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      )}

      {(subGameType === "MCQ" || subGameType === "TRUE_FALSE" || subGameType === "MITOS_FAKTA") && (
        <div>
          <label className="block text-sm text-slate-400 mb-1">Penjelasan (opsional)</label>
          <textarea
            name="explanation"
            rows={2}
            defaultValue={initialValues?.explanation ?? undefined}
            placeholder="Penjelasan singkat setelah menjawab..."
            className={`${inputClass} resize-none`}
          />
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-lg transition-colors"
        >
          {isEdit ? "Simpan Perubahan" : "Tambah Soal"}
        </button>
        {isEdit && (
          <button
            type="button"
            onClick={onDone}
            className="px-6 py-2 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}
