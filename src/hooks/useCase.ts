import { useEffect, useState } from "react";
import type { CaseDetail } from "@/types/case";

type CaseLoadStatus = "loading" | "ready" | "not-found" | "error";

export function useCase(caseId: string) {
  const [caseDetail, setCaseDetail] = useState<CaseDetail | null>(null);
  const [status, setStatus] = useState<CaseLoadStatus>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadCase() {
      try {
        const response = await fetch(`/api/v1/cases/${caseId}`, { credentials: "include" });

        if (ignore) return;

        if (response.status === 404) {
          setStatus("not-found");
          return;
        }

        if (!response.ok) {
          setStatus("error");
          return;
        }

        const body: CaseDetail = await response.json();

        if (ignore) return;

        setCaseDetail(body);
        setStatus("ready");
      } catch {
        if (!ignore) setStatus("error");
      }
    }

    loadCase();

    return () => {
      ignore = true;
    };
  }, [caseId, attempt]);

  function retry() {
    setStatus("loading");
    setAttempt((current) => current + 1);
  }

  function reload() {
    setAttempt((current) => current + 1);
  }

  return { caseDetail, status, retry, reload };
}