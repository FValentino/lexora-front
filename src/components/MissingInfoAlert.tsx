import { AlertIcon } from "@/components/icons";
import { getMissingFields } from "@/lib/modelCompleteness";
import type { Model } from "@/types/model";
import type { Source } from "@/types/source";

export default function MissingInfoAlert({ model, sources }: { model: Model; sources?: Source[] }) {
  const missing = getMissingFields(model, sources);
  if (missing.length === 0) return null;

  return (
    <div role="status" className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <AlertIcon className="mt-0.5 size-5 shrink-0 text-amber-600" />
      <p>
        <span className="font-semibold">Información faltante: </span>
        {missing.join(", ")}.
      </p>
    </div>
  );
}