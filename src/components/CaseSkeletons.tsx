import Skeleton from "@/components/ui/Skeleton";

export function CaseListSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Cargando casos...</span>
      <Skeleton className="mb-3 h-5 w-20" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CaseInfoSkeleton() {
  return (
    <div role="status" className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-8">
      <span className="sr-only">Cargando caso...</span>
      <Skeleton className="mb-3 h-6 w-40" />
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="mt-3 h-5 w-full" />
      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-10" />
        ))}
      </div>
    </div>
  );
}

export function DocumentListSkeleton() {
  return (
    <div role="status" className="divide-y divide-slate-200">
      <span className="sr-only">Cargando documentos...</span>
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="flex items-center gap-4 py-4">
          <Skeleton className="size-10 shrink-0" />
          <div className="flex w-full flex-col gap-2">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}