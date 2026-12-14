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
  if (sources.length === 0) {
    return <p className="text-sm text-slate-500">Este modelo no tiene fuentes asociadas.</p>;
  }

  return (
    <ul className="flex flex-col divide-y divide-slate-100">
      {sources.map((source) => (
        <li key={source.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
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
          {source.notes && <p className="text-sm text-slate-600">{source.notes}</p>}
        </li>
      ))}
    </ul>
  );
}