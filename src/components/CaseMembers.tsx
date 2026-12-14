"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { AlertIcon } from "@/components/icons";
import { apiErrorMessage } from "@/lib/apiErrorMessage";
import type { CaseDetail, CaseMember, User } from "@/types/case";

type CaseMembersProps = {
  caseDetail: CaseDetail;
  onChanged: () => void;
};

const ERROR_MESSAGES: Record<number, string> = {
  401: "Tu sesión venció. Volvé a iniciar sesión.",
  403: "Solo el propietario puede gestionar los colaboradores.",
  404: "El caso o el usuario ya no existe, o perdiste el acceso.",
  409: "Ese usuario ya es miembro del caso.",
};

const actionClass =
  "rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-primary-mid hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid disabled:pointer-events-none disabled:opacity-50";

function operationError(response: Response, fallback: string): string {
  return apiErrorMessage(response.status, fallback, ERROR_MESSAGES);
}

export default function CaseMembers({ caseDetail, onChanged }: CaseMembersProps) {
  const [query, setQuery] = useState("");
  const [candidates, setCandidates] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState<string | null>(null);
  const [memberToRemove, setMemberToRemove] = useState<CaseMember | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const members = caseDetail.members;

  if (caseDetail.myRole !== "owner") return null;

  async function searchCandidates(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const searchTerm = query.trim();

    setSearchError(null);
    setCandidates([]);

    if (searchTerm.length < 3) {
      setSearchError("Ingresá al menos 3 caracteres para buscar.");
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `/api/v1/cases/${caseDetail.id}/member-candidates?query=${encodeURIComponent(searchTerm)}`,
        { credentials: "include" },
      );

      if (!response.ok) {
        setSearchError(operationError(response, "No se pudo buscar usuarios. Intentá de nuevo."));
        return;
      }

      const result: { items: User[] } = await response.json();
      setCandidates(result.items);

      if (result.items.length === 0) setSearchError("No encontramos usuarios disponibles con esos datos.");
    } catch {
      setSearchError("No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.");
    } finally {
      setIsSearching(false);
    }
  }

  async function addMember(user: User) {
    setActionError(null);
    setIsAdding(user.id);

    try {
      const response = await fetch(`/api/v1/cases/${caseDetail.id}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId: user.id }),
      });

      if (!response.ok) {
        setActionError(operationError(response, "No se pudo agregar al colaborador. Intentá de nuevo."));
        return;
      }

      setCandidates((current) => current.filter((candidate) => candidate.id !== user.id));
      onChanged();
    } catch {
      setActionError("No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.");
    } finally {
      setIsAdding(null);
    }
  }

  async function removeMember() {
    if (!memberToRemove) return;

    setActionError(null);
    setIsRemoving(true);

    try {
      const response = await fetch(
        `/api/v1/cases/${caseDetail.id}/members/${memberToRemove.userId}`,
        { method: "DELETE", credentials: "include" },
      );

      if (!response.ok) {
        setActionError(operationError(response, "No se pudo revocar el acceso. Intentá de nuevo."));
        return;
      }

      setMemberToRemove(null);
      onChanged();
    } catch {
      setActionError("No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.");
    } finally {
      setIsRemoving(false);
    }
  }

  return (
    <section className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-8">
      <h2 className="mb-1 text-lg font-semibold text-primary">Colaboradores</h2>
      <p className="mb-5 text-sm text-slate-600">
        Solo vos, como propietario, podés agregar o quitar colaboradores.
      </p>

      <ul className="mb-6 divide-y divide-slate-200">
        {members.map((member) => (
          <li key={member.userId} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="font-medium text-slate-900">{member.user.fullName}</p>
              <p className="break-all text-sm text-slate-500">{member.user.email}</p>
              <p className="text-xs font-medium text-slate-500">
                {member.role === "owner" ? "Propietario" : "Colaborador"}
              </p>
            </div>
            {member.role === "collaborator" && (
              <button
                type="button"
                onClick={() => {
                  setActionError(null);
                  setMemberToRemove(member);
                }}
                className={`${actionClass} hover:border-red-700 hover:text-red-700`}
              >
                Revocar acceso
              </button>
            )}
          </li>
        ))}
      </ul>

      <form onSubmit={searchCandidates} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor={`member-search-${caseDetail.id}`} className="mb-1 block text-sm font-medium text-slate-700">
            Buscar usuario por nombre o email
          </label>
          <input
            id={`member-search-${caseDetail.id}`}
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full rounded-full border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none focus:border-primary-mid focus:ring-3 focus:ring-primary-mid/25"
          />
        </div>
        <Button type="submit" disabled={isSearching}>
          {isSearching ? "Buscando..." : "Buscar"}
        </Button>
      </form>

      {searchError && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {searchError}
        </p>
      )}

      {candidates.length > 0 && (
        <ul className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200">
          {candidates.map((candidate) => (
            <li key={candidate.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900">{candidate.fullName}</p>
                <p className="break-all text-sm text-slate-500">{candidate.email}</p>
              </div>
              <Button onClick={() => addMember(candidate)} disabled={isAdding !== null}>
                {isAdding === candidate.id ? "Agregando..." : "Agregar"}
              </Button>
            </li>
          ))}
        </ul>
      )}

      {actionError && (
        <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-red-700">
          <AlertIcon className="size-5 shrink-0" />
          {actionError}
        </p>
      )}

      {memberToRemove && (
        <ConfirmDialog
          title="¿Revocar acceso al caso?"
          description={
            <p>
              <span className="font-medium text-slate-900">{memberToRemove.user.fullName}</span> dejará de ver este
              caso y sus documentos. Puede volver a ser agregado por el propietario.
            </p>
          }
          confirmLabel="Revocar acceso"
          isConfirming={isRemoving}
          error={actionError}
          onConfirm={removeMember}
          onCancel={() => {
            if (!isRemoving) setMemberToRemove(null);
          }}
        />
      )}
    </section>
  );
}
