"use client";

import { useState } from "react";
import Link from "next/link";
import DocumentRow from "@/components/DocumentRow";
import { DocumentListSkeleton } from "@/components/CaseSkeletons";
import Pagination from "@/components/Pagination";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import RefreshArea from "@/components/ui/RefreshArea";
import { AlertIcon, DocumentIcon } from "@/components/icons";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import type { CaseDocumentSummary } from "@/types/document";

export default function DocumentsOverview() {
  const [page, setPage] = useState(1);
  const { data, status, isRefreshing, retry, reload } = usePaginatedList<CaseDocumentSummary>(
    "/api/v1/documents",
    { page },
  );
  const currentUser = useCurrentUser();

  function handleDeleted() {
    if (data?.items.length === 1 && page > 1) {
      setPage(page - 1);
      return;
    }

    reload();
  }

  if (status === "loading") return <DocumentListSkeleton />;

  if (status === "error" || !data) {
    return (
      <EmptyState
        tone="error"
        title="No se pudieron cargar los documentos"
        description="Hubo un problema al consultar los documentos de tus casos. Intentá de nuevo."
        icon={<AlertIcon className="size-7" />}
        action={<Button onClick={retry}>Reintentar</Button>}
      />
    );
  }

  if (data.items.length === 0) {
    return (
      <EmptyState
        title="Todavía no hay documentos en tus casos"
        description="Los PDF se suben desde el detalle del caso al que pertenecen."
        icon={<DocumentIcon />}
        action={
          <Link
            href="/casos"
            className="inline-flex items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-accent-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid focus-visible:ring-offset-2"
          >
            Ver mis casos
          </Link>
        }
      />
    );
  }

  return (
    <>
      <p className="mb-3 text-sm text-slate-500" aria-live="polite">
        {data.total} {data.total === 1 ? "documento" : "documentos"} asociados a tus casos
      </p>
      <RefreshArea isRefreshing={isRefreshing}>
        <ul className="divide-y divide-slate-200 rounded-3xl bg-white px-6 shadow-xl shadow-slate-900/5 md:px-8">
          {data.items.map((document) => (
            <DocumentRow
              key={document.id}
              document={document}
              canDelete={document.caseRole === "owner" || document.uploadedBy.id === currentUser?.id}
              caseInfo={{ id: document.caseId, title: document.caseTitle }}
              onDeleted={handleDeleted}
            />
          ))}
        </ul>
      </RefreshArea>
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        limit={data.limit}
        onPageChange={setPage}
      />
    </>
  );
}
