"use client";

import { useState } from "react";
import { SOURCE_TYPE_LABELS, type Source } from "@/types/source";

function isSafeUrl(url: string) {
  try {
    const { protocol } = new URL(url);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

export default function ModelSources({ sources }: { sources: Source[] }) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function downloadSource(source: Source) {
    setDownloadingId(source.id);
    setError(null);
    try {
      const response = await fetch(`/api/v1/sources/${source.id}/download-url`, { credentials: "include" });
      if (!response.ok) {
        setError(`No se pudo preparar la descarga de "${source.title}".`);
        return;
      }
      const reference: { downloadUrl: string } = await response.json();
      window.location.assign(reference.downloadUrl);
    } catch {
      setError(`No se pudo conectar para descargar "${source.title}".`);
    } finally {
      setDownloadingId(null);
    }
  }

  if (sources.length === 0) {
    return <p className="text-sm text-slate-500">Este modelo no tiene fuentes asociadas.</p>;
  }

  return (
    <>
      {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
      <ul className="flex flex-col divide-y divide-slate-100">
        {sources.map((source) => (
          <li id={`source-${source.id}`} key={source.id} className="flex scroll-mt-6 flex-col gap-1 py-3 first:pt-0 last:pb-0">
            <span className="text-xs uppercase tracking-wide text-slate-500">
              {SOURCE_TYPE_LABELS[source.type]}
              {source.issuer ? ` · ${source.issuer}` : ""}
            </span>
            {source.url && isSafeUrl(source.url) ? (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary-mid hover:underline"
              >
                {source.title} ↗
              </a>
            ) : (
              <span className="font-medium text-slate-800">{source.title}</span>
            )}
            {source.fileName && (
              <button
                type="button"
                disabled={downloadingId === source.id}
                onClick={() => void downloadSource(source)}
                className="w-fit text-sm font-medium text-primary-mid hover:underline disabled:opacity-50"
              >
                {downloadingId === source.id ? "Preparando descarga..." : `Descargar ${source.fileName}`}
              </button>
            )}
            {source.notes && <p className="text-sm text-slate-600">{source.notes}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}