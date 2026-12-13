import type { Model } from "@/types/model";

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
    dateStyle: "long",
    timeZone: "America/Argentina/Buenos_Aires",
});

type ReviewInfoProps = {
    model: Model;
    reviewerName?: string | null;
};

export default function ReviewInfo({ model, reviewerName }: ReviewInfoProps) {
    if (!model.reviewedAt) return null;

    const label = model.status === "revisado" ? "Revisado" : "Última revisión";

    return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <span className="font-semibold">{label}</span>
            <span>Fecha: {dateFormatter.format(new Date(model.reviewedAt))}</span>
            <span>Responsable: {reviewerName ?? "No informado"}</span>
        </div>
    );
}
