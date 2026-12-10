"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import CaseDocuments from "@/components/CaseDocuments";
import CaseInfo from "@/components/CaseInfo";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { AlertIcon, FolderIcon } from "@/components/icons";
import { useCase } from "@/hooks/useCase";
import { CaseInfoSkeleton } from "@/components/CaseSkeletons";

export default function CaseDetailPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const { caseDetail, status, retry } = useCase(caseId);

  function renderCase() {
    if (status === "loading") {
      return <CaseInfoSkeleton />;
    }

    if (status === "not-found") {
      return (
        <EmptyState
          title="No encontramos este caso"
          description="Puede que no exista o que no tengas acceso."
          icon={<FolderIcon />}
        />
      );
    }

    if (status === "error" || !caseDetail) {
      return (
        <EmptyState
          tone="error"
          title="No se pudo cargar el caso"
          description="Revisá tu conexión e intentá de nuevo."
          icon={<AlertIcon className="size-7" />}
          action={<Button onClick={retry}>Reintentar</Button>}
        />
      );
    }

    return (
      <div className="flex flex-col gap-6">
        <CaseInfo caseDetail={caseDetail} />
        <CaseDocuments caseId={caseDetail.id} />
      </div>
    );
  }

  return (
    <>
      <Link
        href="/casos"
        className="mb-4 inline-block text-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid"
      >
        <span aria-hidden="true">←</span> Volver a casos
      </Link>
      {renderCase()}
    </>
  );
}