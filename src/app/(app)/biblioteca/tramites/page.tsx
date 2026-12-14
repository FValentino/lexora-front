"use client";

import { useState } from "react";
import Link from "next/link";
import ModelList from "@/components/ModelList";
import type { LibraryKind } from "@/types/model";

export default function ProceduresPage() {
  const [kind, setKind] = useState<Extract<LibraryKind, "tramite" | "reporte">>("tramite");
  const isProcedure = kind === "tramite";

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Trámites y reportes</h1>
          <p className="mt-1 text-sm text-slate-600">
            Bases reutilizables para generar documentos desde casos en una etapa futura.
          </p>
        </div>
        <Link
          href={`/biblioteca/tramites/nuevo?kind=${kind}`}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-accent-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid focus-visible:ring-offset-2"
        >
          <span aria-hidden="true">+</span>
          Nueva base de {isProcedure ? "trámite" : "reporte"}
        </Link>
      </div>
      <div role="tablist" aria-label="Tipo de base" className="mb-5 flex gap-2">
        <button
          type="button"
          role="tab"
          aria-selected={isProcedure}
          onClick={() => setKind("tramite")}
          className={`rounded-full px-4 py-2 text-sm font-semibold ${isProcedure ? "bg-primary text-white" : "bg-slate-100 text-slate-700"}`}
        >
          Trámites
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isProcedure}
          onClick={() => setKind("reporte")}
          className={`rounded-full px-4 py-2 text-sm font-semibold ${!isProcedure ? "bg-primary text-white" : "bg-slate-100 text-slate-700"}`}
        >
          Reportes
        </button>
      </div>
      <ModelList key={kind} libraryKind={kind} />
    </>
  );
}
