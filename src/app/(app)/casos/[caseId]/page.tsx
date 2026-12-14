"use client";

import { useParams } from "next/navigation";
import CaseMembers from "@/components/CaseMembers";
import CaseDocuments from "@/components/CaseDocuments";
import CaseInfo from "@/components/CaseInfo";
import CaseLoader from "@/components/CaseLoader";
import BackLink from "@/components/ui/BackLink";
import CaseTemplateFill from "@/components/CaseTemplateFill";

export default function CaseDetailPage() {
  const { caseId } = useParams<{ caseId: string }>();

  return (
    <>
      <BackLink href="/casos">Volver a casos</BackLink>
      <CaseLoader caseId={caseId}>
        {(caseDetail, reloadCase) => (
          <div className="flex flex-col gap-6">
            <CaseInfo caseDetail={caseDetail} />
            <CaseMembers caseDetail={caseDetail} onChanged={reloadCase} />
            <CaseDocuments caseId={caseDetail.id} myRole={caseDetail.myRole} />
            <CaseTemplateFill caseId={caseDetail.id} />
          </div>
        )}
      </CaseLoader>
    </>
  );
}