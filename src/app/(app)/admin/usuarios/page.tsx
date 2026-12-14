"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/Pagination";
import UserFormDialog from "@/components/UserFormDialog";
import { AlertIcon } from "@/components/icons";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

type AdminUser = {
  id: string;
  full_name: string;
  email: string;
  is_platform_admin: boolean;
  is_active: boolean;
  created_at: string;
};

type UsersResponse = {
  items: AdminUser[];
  total: number;
  page: number;
  limit: number;
};

type LoadStatus = "loading" | "ready" | "error" | "forbidden";

const LIMIT = 10;

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("es-AR");
}

export default function AdminUsersPage() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query.trim(), 350);
  const [pageState, setPageState] = useState({ search: debouncedQuery, page: 1 });
  const page = pageState.search === debouncedQuery ? pageState.page : 1;
  const [retryIndex, setRetryIndex] = useState(0);
  const requestKey = `${debouncedQuery}:${page}:${retryIndex}`;
  const [result, setResult] = useState<{
    requestKey: string;
    status: LoadStatus;
    data: UsersResponse | null;
    message?: string;
  }>({ requestKey: "", status: "loading", data: null });
  const isCurrent = result.requestKey === requestKey;
  const data = isCurrent ? result.data : null;
  const status: LoadStatus = isCurrent ? result.status : "loading";
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (debouncedQuery) params.set("search", debouncedQuery);

    async function load() {
      try {
        const response = await fetch(`/api/v1/users?${params}`, {
          credentials: "include",
          signal: controller.signal,
        });

        if (response.status === 403) {
          setResult({
            requestKey,
            status: "forbidden",
            data: null,
            message: "No tenés permisos para gestionar usuarios.",
          });
          return;
        }

        if (!response.ok) {
          setResult({ requestKey, status: "error", data: null });
          return;
        }

        const body: UsersResponse = await response.json();
        setResult({ requestKey, status: "ready", data: body });
      } catch {
        if (!controller.signal.aborted) {
          setResult({ requestKey, status: "error", data: null });
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [page, debouncedQuery, requestKey, retryIndex]);

  function handleCreated() {
    setIsCreateOpen(false);
    setRetryIndex((value) => value + 1);
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Usuarios</h1>
          <p className="text-sm text-slate-600">Administrá las cuentas del estudio.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>+ Nuevo usuario</Button>
      </div>

      <label htmlFor="admin-users-search" className="sr-only">
        Buscar usuarios
      </label>
      <input
        id="admin-users-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar por nombre o email..."
        className="mb-5 w-full rounded-full border border-slate-300 bg-white px-5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none focus:border-primary-mid focus:ring-3 focus:ring-primary-mid/25"
      />

      {status === "loading" && <p role="status" className="text-center">Cargando usuarios...</p>}

      {status === "forbidden" && (
        <EmptyState
          tone="error"
          title="Acceso restringido"
          description={result.message ?? "No tenés permisos para gestionar usuarios."}
          icon={<AlertIcon className="size-7" />}
        />
      )}

      {status === "error" && (
        <EmptyState
          tone="error"
          title="No se pudieron cargar los usuarios"
          description="Hubo un problema al consultar los usuarios. Revisá tu conexión e intentá de nuevo."
          icon={<AlertIcon className="size-7" />}
          action={<Button onClick={() => setRetryIndex((value) => value + 1)}>Reintentar</Button>}
        />
      )}

      {status === "ready" && data?.items.length === 0 && (
        <EmptyState
          title={debouncedQuery ? "No se encontraron usuarios" : "Todavía no hay usuarios"}
          description={debouncedQuery ? "Probá con otra búsqueda." : "Creá el primer usuario del estudio."}
        />
      )}

      {status === "ready" && data && data.items.length > 0 && (
        <>
          <p className="mb-2 text-sm text-slate-500">
            {data.total} {data.total === 1 ? "usuario" : "usuarios"}
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Nombre</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Email</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Rol</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Alta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((user) => (
                  <tr key={user.id} className="text-slate-700">
                    <td className="px-4 py-3 font-medium text-slate-900">{user.full_name}</td>
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${user.is_platform_admin ? "bg-primary-light text-primary" : "bg-slate-100 text-slate-700"}`}
                      >
                        {user.is_platform_admin ? "Admin" : "Abogado"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${user.is_active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}
                      >
                        {user.is_active ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-4 py-3">{formatDate(user.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={data.page}
            totalPages={totalPages}
            total={data.total}
            limit={data.limit}
            onPageChange={(nextPage) => setPageState({ search: debouncedQuery, page: nextPage })}
          />
        </>
      )}

      {isCreateOpen && (
        <UserFormDialog onClose={() => setIsCreateOpen(false)} onCreated={handleCreated} />
      )}
    </>
  );
}
