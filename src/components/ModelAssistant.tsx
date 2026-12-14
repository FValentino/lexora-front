"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";

const assistantResponseSchema = z.object({
  answer: z.string(),
  claims: z.array(z.object({
    text: z.string(),
    citations: z.array(z.object({
      sourceId: z.string(),
      sourceTitle: z.string(),
      pageNumber: z.number().nullable(),
      quote: z.string(),
    })),
  })),
  insufficient: z.boolean(),
  notConsultedSources: z.array(z.string()),
});

const apiErrorSchema = z.object({
  error: z.object({ message: z.string().optional() }).optional(),
});

export default function ModelAssistant({ modelId }: { modelId: string }) {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<z.infer<typeof assistantResponseSchema> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`/api/v1/models/${modelId}/assistant`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      const body: unknown = await response.json();
      if (!response.ok) {
        const apiError = apiErrorSchema.safeParse(body);
        throw new Error(
          apiError.success
            ? apiError.data.error?.message ?? "No se pudo consultar el asistente."
            : "No se pudo consultar el asistente.",
        );
      }

      const parsed = assistantResponseSchema.safeParse(body);
      if (!parsed.success) throw new Error("El asistente devolvió una respuesta inválida.");
      setResult(parsed.data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo conectar con el asistente. Intentá de nuevo.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="model-assistant" className="rounded-3xl border border-primary-light bg-white p-6 shadow-xl shadow-slate-900/5 md:p-8">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-primary">Asistente del modelo</h2>
        <p className="mt-1 text-sm text-slate-600">
          Preguntá sobre este modelo. Las respuestas incluyen citas textuales para que puedas verificarlas.
        </p>
      </div>

      <form className="flex flex-col gap-3" onSubmit={(event) => void ask(event)}>
        <label className="sr-only" htmlFor="model-assistant-question">Tu pregunta</label>
        <textarea
          id="model-assistant-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={2_000}
          rows={3}
          required
          placeholder="¿Para qué sirve este modelo y qué requisitos debería revisar?"
          className="w-full rounded-2xl border border-slate-300 bg-white p-3 text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-primary-mid focus:ring-3 focus:ring-primary-mid/25"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Usa el contenido de la ficha y PDFs con texto seleccionable. No analiza imágenes ni hace OCR.
          </p>
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-mid disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Consultando..." : "Preguntar"}
          </button>
        </div>
      </form>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      {result && (
        <div className="mt-6 border-t border-slate-200 pt-5" aria-live="polite">
          {result.insufficient ? (
            <p className="font-medium text-slate-800">{result.answer}</p>
          ) : (
            <div className="flex flex-col gap-5">
              {result.claims.map((claim, index) => (
                <article key={`${index}-${claim.text}`} className="flex flex-col gap-3">
                  <p className="whitespace-pre-wrap text-slate-800">{claim.text}</p>
                  <ul className="flex flex-col gap-2">
                    {claim.citations.map((citation, citationIndex) => {
                      const href = citation.sourceId.startsWith("model:")
                        ? "#model-content"
                        : `#source-${citation.sourceId}`;
                      return (
                        <li key={`${citation.sourceId}-${citation.pageNumber}-${citationIndex}`} className="rounded-xl bg-slate-50 p-3 text-sm">
                          <a href={href} className="font-semibold text-primary-mid hover:underline">
                            {citation.sourceTitle}
                            {citation.pageNumber ? ` · pág. ${citation.pageNumber}` : ""}
                          </a>
                          <blockquote className="mt-1 border-l-2 border-primary-light pl-3 text-slate-600">
                            “{citation.quote}”
                          </blockquote>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              ))}
            </div>
          )}

          {result.notConsultedSources.length > 0 && (
            <p className="mt-5 text-xs text-slate-500">
              No se pudo consultar el contenido de estas fuentes: {result.notConsultedSources.join(", ")}.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
