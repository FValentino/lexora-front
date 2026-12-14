"use client";

import { CaseInfoSkeleton } from "@/components/CaseSkeletons";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { AlertIcon, FolderIcon } from "@/components/icons";
import { useCase } from "@/hooks/useCase";
import type { CaseDetail } from "@/types/case";

type CaseLoaderProps = {
  caseId: string;
  children: (caseDetail: CaseDetail, reload: () => void) => React.ReactNode;
};

export default function CaseLoader({ caseId, children }: CaseLoaderProps) {
  const { caseDetail, status, retry, reload } = useCase(caseId);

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

  return children(caseDetail, reload);
}