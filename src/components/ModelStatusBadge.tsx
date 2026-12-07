import { MODEL_STATUS_LABELS, type ModelStatus } from "@/types/model";

const STATUS_STYLES: Record<ModelStatus, string> = {
  borrador: "bg-slate-100 text-slate-700 ring-slate-300",
  pendiente_revision: "bg-amber-50 text-amber-800 ring-amber-300",
  revisado: "bg-emerald-50 text-emerald-800 ring-emerald-300",
  requiere_actualizacion: "bg-accent-light text-accent ring-accent/30",
};

type ModelStatusBadgeProps = {
  status: ModelStatus;
};

export default function ModelStatusBadge({ status }: ModelStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {MODEL_STATUS_LABELS[status]}
    </span>
  );
}