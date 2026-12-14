"use client";

import { useState } from "react";
import CaseCard from "@/components/CaseCard";
import { CaseListSkeleton } from "@/components/CaseSkeletons";
import Pagination from "@/components/Pagination";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import RefreshArea from "@/components/ui/RefreshArea";
import { AlertIcon, FolderIcon } from "@/components/icons";
import { useCases } from "@/hooks/useCases";

export default function CaseList() {
  const [page, setPage] = useState(1);
  const { data, status, isRefreshing, retry } = useCases({ page });

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (status === "loading") {
    return <CaseListSkeleton />;
  }

  if (status === "error" || !data) {
    return (
      <EmptyState
        tone="error"
        title="No se pudieron cargar los casos"
        description="Hubo un problema al consultar tus casos. Revisá tu conexión e intentá de nuevo."
        icon={<AlertIcon className="size-7" />}
        action={<Button onClick={retry}>Reintentar</Button>}
      />
    );
  }

  if (data.items.length === 0) {
    return (
      <EmptyState
        title="Todavía no tenés casos"
        description="Acá van a aparecer los casos que crees y los que compartan con vos."
        icon={<FolderIcon />}
      />
    );
  }

  return (
    <>
      <p className="mb-3 text-sm text-slate-500" aria-live="polite">
        {data.total} {data.total === 1 ? "caso" : "casos"}
      </p>
      <RefreshArea isRefreshing={isRefreshing}>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.items.map((caseSummary) => (
            <li key={caseSummary.id}>
              <CaseCard caseSummary={caseSummary} />
            </li>
          ))}
        </ul>
      </RefreshArea>
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        limit={data.limit}
        onPageChange={handlePageChange}
      />
    </>
  );
}