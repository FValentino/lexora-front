import Link from "next/link";
import { CASE_ROLE_LABELS, CASE_STATUS_LABELS, type CaseSummary } from "@/types/case";

type CaseCardProps = {
  caseSummary: CaseSummary;
};

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

function countLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export default function CaseCard({ caseSummary }: CaseCardProps) {
  const { id, title, status, myRole, memberCount, documentCount, updatedAt } = caseSummary;

  return (
    <article className="relative flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-mid hover:shadow-md focus-within:ring-2 focus-within:ring-primary-mid">
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
        <span className="rounded-full bg-primary-light px-2.5 py-1 text-primary">{CASE_ROLE_LABELS[myRole]}</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{CASE_STATUS_LABELS[status]}</span>
      </div>
      <h2 className="text-lg font-semibold text-slate-900">
        <Link href={`/casos/${id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
          {title}
        </Link>
      </h2>
      <p className="text-sm text-slate-600">
        {countLabel(documentCount, "documento", "documentos")} · {countLabel(memberCount, "miembro", "miembros")}
      </p>
      <p className="mt-auto text-xs text-slate-500">
        Actualizado el <time dateTime={updatedAt}>{dateFormatter.format(new Date(updatedAt))}</time>
      </p>
    </article>
  );
}