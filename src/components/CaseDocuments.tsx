"use client";

import { useState } from "react";
import { DocumentListSkeleton } from "@/components/CaseSkeletons";
import DocumentRow from "@/components/DocumentRow";
import DocumentUpload from "@/components/DocumentUpload";
import Pagination from "@/components/Pagination";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import RefreshArea from "@/components/ui/RefreshArea";
import { AlertIcon, DocumentIcon } from "@/components/icons";
import { useCaseDocuments } from "@/hooks/useCaseDocuments";

type CaseDocumentsProps = {
  caseId: string;
};

export default function CaseDocuments({ caseId }: CaseDocumentsProps) {
  const [page, setPage] = useState(1);
  const { data, status, isRefreshing, retry, reload } = useCaseDocuments(caseId, page);

  function handleUploaded() {
    setPage(1);
    reload();
  }

  function renderDocuments() {
    if (status === "loading") {
      return <DocumentListSkeleton />;
    }

    if (status === "error" || !data) {
      return (
        <EmptyState
          tone="error"
          title="No se pudieron cargar los documentos"
          description="Hubo un problema al consultar los documentos de este caso."
          icon={<AlertIcon className="size-7" />}
          action={<Button onClick={retry}>Reintentar</Button>}
        />
      );
    }

    if (data.items.length === 0) {
      return (
        <EmptyState
          title="Este caso no tiene documentos"
          description="Cuando se suban documentos, van a aparecer acá."
          icon={<DocumentIcon />}
        />
      );
    }

    return (
      <>
        <RefreshArea isRefreshing={isRefreshing}>
          <ul className="divide-y divide-slate-200">
            {data.items.map((document) => (
              <DocumentRow key={document.id} document={document} />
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

  return (
    <section className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-8">
      <h2 className="mb-3 text-lg font-semibold text-primary">Documentos</h2>
      <DocumentUpload caseId={caseId} onUploaded={handleUploaded} />
      {renderDocuments()}
    </section>
  );
}