"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/icons";

type CopyStatus = "idle" | "copied" | "error";

type CopyButtonProps = {
  text: string;
  label?: string;
};

export default function CopyButton({ text, label = "Copiar contenido" }: CopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("error");
    }

    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid focus-visible:ring-offset-2"
    >
      {status === "copied" ? <CheckIcon className="size-4 text-green-600" /> : <CopyIcon />}
      <span aria-live="polite">
        {status === "copied" ? "¡Copiado!" : status === "error" ? "No se pudo copiar" : label}
      </span>
    </button>
  );
}