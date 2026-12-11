"use client";

import { useParams } from "next/navigation";
import CaseForm from "@/components/CaseForm";
import CaseLoader from "@/components/CaseLoader";
import BackLink from "@/components/ui/BackLink";
import EmptyState from "@/components/ui/EmptyState";
import { FolderIcon } from "@/components/icons";

export default function EditCasePage() {
  const { caseId } = useParams<{ caseId: string }>();

  return (
    <>
      <BackLink href={`/casos/${caseId}`}>Volver al caso</BackLink>
      <h1 className="mb-4 text-2xl font-bold md:text-3xl">Editar caso</h1>
      <CaseLoader caseId={caseId}>
        {(caseDetail) =>
          caseDetail.myRole === "owner" ? (
            <div className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-10">
              <CaseForm key={caseDetail.updatedAt} caseDetail={caseDetail} />
            </div>
          ) : (
            <EmptyState
              title="No podés editar este caso"
              description="Solo el propietario puede cambiar sus datos."
              icon={<FolderIcon />}
            />
          )
        }
      </CaseLoader>
    </>
  );
}