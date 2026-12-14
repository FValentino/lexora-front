"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import CategoryFormDialog from "@/components/CategoryFormDialog";
import CategoryListItem from "@/components/CategoryListItem";
import { AlertIcon, FolderIcon } from "@/components/icons";
import { flattenCategories } from "@/lib/categoryTree";
import type { Category, ListResponse } from "@/types/catalog";

type LoadStatus = "loading" | "ready" | "error" | "forbidden";

export default function AdminCategoriesPage() {
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [categories, setCategories] = useState<Category[]>([]);
  const [reloadIndex, setReloadIndex] = useState(0);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setStatus("loading");
      try {
        const response = await fetch("/api/v1/categories", {
          credentials: "include",
          signal: controller.signal,
        });

        if (response.status === 403) {
          setStatus("forbidden");
          return;
        }

        if (!response.ok) {
          setStatus("error");
          return;
        }

        const body: ListResponse<Category> = await response.json();
        setCategories(body.items);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [reloadIndex]);

  function reload() {
    setReloadIndex((value) => value + 1);
  }

  function startEdit(category: Category) {
    setEditingId(category.id);
    setEditingName(category.name);
    setEditError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingName("");
    setEditError(null);
  }

  async function saveEdit(categoryId: string) {
    const name = editingName.trim();
    if (!name) {
      setEditError("El nombre no puede estar vacío.");
      return;
    }

    setEditError(null);
    setIsSavingEdit(true);

    try {
      const response = await fetch(`/api/v1/categories/${categoryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name }),
      });

      if (response.ok) {
        cancelEdit();
        reload();
        return;
      }

      if (response.status === 404) {
        setEditError("La categoría ya no existe.");
        return;
      }

      if (response.status === 409) {
        setEditError("Ya existe una categoría con ese nombre.");
        return;
      }

      setEditError("No se pudo guardar el cambio. Intentá de nuevo.");
    } catch {
      setEditError("No se pudo conectar con el servidor.");
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    setDeleteError(null);
    setIsDeleting(true);

    try {
      const response = await fetch(`/api/v1/categories/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (response.ok) {
        setDeleteTarget(null);
        reload();
        return;
      }

      if (response.status === 404) {
        setDeleteError("La categoría ya no existe.");
        return;
      }

      if (response.status === 409) {
        const body = (await response.json().catch(() => null)) as
          | { error?: { message?: string } }
          | null;
        setDeleteError(body?.error?.message ?? "No se puede eliminar esta categoría.");
        return;
      }

      setDeleteError("No se pudo eliminar la categoría. Intentá de nuevo.");
    } catch {
      setDeleteError("No se pudo conectar con el servidor.");
    } finally {
      setIsDeleting(false);
    }
  }

  const rows = flattenCategories(categories);

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Categorías</h1>
          <p className="text-sm text-slate-600">Administrá la jerarquía de categorías.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>+ Nueva categoría</Button>
      </div>

      {status === "loading" && <p role="status" className="text-center">Cargando categorías...</p>}

      {status === "forbidden" && (
        <EmptyState
          tone="error"
          title="Acceso restringido"
          description="No tenés permisos para gestionar categorías."
          icon={<AlertIcon className="size-7" />}
        />
      )}

      {status === "error" && (
        <EmptyState
          tone="error"
          title="No se pudieron cargar las categorías"
          description="Hubo un problema al consultar las categorías. Revisá tu conexión e intentá de nuevo."
          icon={<AlertIcon className="size-7" />}
          action={<Button onClick={reload}>Reintentar</Button>}
        />
      )}

      {status === "ready" && rows.length === 0 && (
        <EmptyState
          title="Todavía no hay categorías"
          description="Creá la primera categoría para organizar modelos y fuentes."
          icon={<FolderIcon className="size-7" />}
        />
      )}

      {status === "ready" && rows.length > 0 && (
        <ul className="flex flex-col gap-2">
          {rows.map((row) => (
            <CategoryListItem
              key={row.id}
              row={row}
              isEditing={editingId === row.id}
              editingName={editingName}
              isSavingEdit={isSavingEdit}
              editError={editingId === row.id ? editError : null}
              onStartEdit={() => startEdit(row)}
              onCancelEdit={cancelEdit}
              onChangeName={setEditingName}
              onSaveEdit={() => saveEdit(row.id)}
              onRequestDelete={() => {
                setDeleteError(null);
                setDeleteTarget(row);
              }}
            />
          ))}
        </ul>
      )}

      {isCreateOpen && (
        <CategoryFormDialog
          categories={categories}
          onClose={() => setIsCreateOpen(false)}
          onCreated={() => {
            setIsCreateOpen(false);
            reload();
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Eliminar categoría"
          description={
            <p>
              ¿Seguro que querés eliminar <strong>{deleteTarget.name}</strong>? Esta acción no se puede deshacer.
            </p>
          }
          confirmLabel="Eliminar categoría"
          isConfirming={isDeleting}
          error={deleteError}
          onConfirm={confirmDelete}
          onCancel={() => {
            if (!isDeleting) setDeleteTarget(null);
          }}
        />
      )}
    </>
  );
}
