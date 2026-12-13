import Link from "next/link";
import type { ModelListItem } from "@/types/model";
import ModelStatusBadge from "@/components/ModelStatusBadge";

type ModelCardProps = {
  model: ModelListItem;
  categoryName: string | null;
  jurisdictionName: string | null;
};

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

export default function ModelCard({ model, categoryName, jurisdictionName }: ModelCardProps) {
  const isUnreviewed = model.status !== "revisado";

  return (
    <article className="relative flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-mid hover:shadow-md focus-within:ring-2 focus-within:ring-primary-mid">
      {(isUnreviewed || categoryName || jurisdictionName) && (
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          {isUnreviewed && <ModelStatusBadge status={model.status} />}
          {categoryName && (
            <span className="rounded-full bg-primary-light px-2.5 py-1 text-primary">{categoryName}</span>
          )}
          {jurisdictionName && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{jurisdictionName}</span>
          )}
        </div>
      )}
      <h2 className="text-lg font-semibold text-slate-900">
        <Link
          href={`/biblioteca/${model.id}`}
          className="after:absolute after:inset-0 focus-visible:outline-none"
        >
          {model.title}
        </Link>
      </h2>
      <p className="line-clamp-2 text-sm text-slate-600">{model.summary}</p>
      <p className="mt-auto text-xs text-slate-500">
        Actualizado el{" "}
        <time dateTime={model.updatedAt}>{dateFormatter.format(new Date(model.updatedAt))}</time>
      </p>
    </article>
  );
}