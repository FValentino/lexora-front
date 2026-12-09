import { formatDate } from "@/lib/format";
import { CASE_ROLE_LABELS, CASE_STATUS_LABELS, type CaseDetail } from "@/types/case";

type CaseInfoProps = {
  caseDetail: CaseDetail;
};

export default function CaseInfo({ caseDetail }: CaseInfoProps) {
  const { title, description, status, myRole, owner, memberCount, createdAt, updatedAt } = caseDetail;

  const facts = [
    { label: "Propietario", value: owner.fullName },
    { label: "Miembros", value: memberCount },
    { label: "Creado", value: formatDate(createdAt) },
    { label: "Actualizado", value: formatDate(updatedAt) },
  ];

  return (
    <section className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-8">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium">
        <span className="rounded-full bg-primary-light px-2.5 py-1 text-primary">{CASE_ROLE_LABELS[myRole]}</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{CASE_STATUS_LABELS[status]}</span>
      </div>
      <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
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