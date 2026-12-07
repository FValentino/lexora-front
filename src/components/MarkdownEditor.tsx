"use client";

import { useState } from "react";
import MarkdownPreview from "@/components/MarkdownPreview";

type MarkdownEditorProps = {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  error?: string;
};

export default function MarkdownEditor({ label, name, defaultValue = "", required, error }: MarkdownEditorProps) {
  const [content, setContent] = useState(defaultValue);
  const errorId = `${name}-error`;
  const hintId = `${name}-hint`;

  return (
    <div className="my-3 flex w-full flex-col items-center">
      <label className="text-lg font-bold" htmlFor={name}>
        {label}
      </label>
      <p id={hintId} className="mb-2 text-center text-sm text-slate-500">
        Usá <code># Título</code>, <code>**negrita**</code>, <code>*cursiva*</code> y <code>- ítem</code> para las listas.
      </p>

      <div className="grid w-full gap-4 lg:grid-cols-2">
        <textarea
          id={name}
          name={name}
          rows={14}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          className={`w-full rounded-2xl border bg-white p-3 font-mono text-sm text-slate-900 outline-none transition-colors focus:ring-3 ${error ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : "border-slate-300 focus:border-primary-mid focus:ring-primary-mid/25"}`}
        />

        <div aria-label="Vista previa" className="min-h-40 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p aria-hidden="true" className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Vista previa
          </p>
          <MarkdownPreview content={content} />
        </div>
      </div>

      {error && (
        <p id={errorId} className="mt-1 w-full text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}