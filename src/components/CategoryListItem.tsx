"use client";

import Button from "@/components/ui/Button";
import { KIND_LABELS, type CategoryRow } from "@/lib/categoryTree";

type CategoryListItemProps = {
  row: CategoryRow;
  isEditing: boolean;
  editingName: string;
  isSavingEdit: boolean;
  editError: string | null;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onChangeName: (value: string) => void;
  onSaveEdit: () => void;
  onRequestDelete: () => void;
};

export default function CategoryListItem({
  row,
  isEditing,
  editingName,
  isSavingEdit,
  editError,
  onStartEdit,
  onCancelEdit,
  onChangeName,
  onSaveEdit,
  onRequestDelete,
}: CategoryListItemProps) {
  return (
    <li
      className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
      style={{ marginLeft: `${row.depth * 16}px` }}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          {isEditing ? (
            <div className="flex flex-col gap-2">
              <input
                value={editingName}
                onChange={(event) => onChangeName(event.target.value)}
                aria-label="Nombre de la categoría"
                className="w-full rounded-full border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none focus:border-primary-mid focus:ring-3 focus:ring-primary-mid/25"
              />
              {editError && (
                <p role="alert" className="text-sm text-red-700">{editError}</p>
              )}
              <div className="flex gap-2">
                <Button onClick={onSaveEdit} disabled={isSavingEdit}>
                  {isSavingEdit ? "Guardando..." : "Guardar"}
                </Button>
                <button
                  type="button"
                  onClick={onCancelEdit}
                  disabled={isSavingEdit}
                  className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="flex items-center gap-2 font-medium text-slate-900">
                {row.depth > 0 && <span aria-hidden className="text-slate-400">└</span>}
                <span className="truncate">{row.name}</span>
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex rounded-full bg-primary-light px-3 py-1 font-semibold text-primary">
                  {KIND_LABELS[row.kind]}
                </span>
                <span className="truncate">/{row.slug}</span>
              </div>
            </>
          )}
        </div>

        {!isEditing && (
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={onStartEdit}
              className="rounded-full px-4 py-1.5 text-sm text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={onRequestDelete}
              className="rounded-full px-4 py-1.5 text-sm text-red-700 transition-colors hover:bg-red-50"
            >
              Eliminar
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
