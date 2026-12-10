import { formatDate } from "@/lib/format";
import CaseRoleBadge from "@/components/CaseRoleBadge";
import { CASE_STATUS_LABELS, type CaseDetail } from "@/types/case";
import Link from "next/link";

type CaseInfoProps = {
  caseDetail: CaseDetail;
};

export default function CaseInfo({ caseDetail }: CaseInfoProps) {
  const { id, title, description, status, myRole, owner, memberCount, createdAt, updatedAt } = caseDetail;

  const facts = [
    { label: "Propietario", value: owner.fullName },
    { label: "Miembros", value: memberCount },
    { label: "Creado", value: formatDate(createdAt) },
    { label: "Actualizado", value: formatDate(updatedAt) },
  ];

  return (
    <section className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-8">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium">
        <CaseRoleBadge role={myRole} />
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{CASE_STATUS_LABELS[status]}</span>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        {myRole === "owner" && (
          <Link
            href={`/casos/${id}/editar`}
            className="inline-flex shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-primary-mid hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid"
          >
            Editar caso
          </Link>
        )}
      </div>
      <p className="mt-2 whitespace-pre-line text-slate-600">{description ?? "Este caso no tiene descripción."}</p>
      <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{fact.label}</dt>
            <dd className="mt-1 text-sm text-slate-900">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}