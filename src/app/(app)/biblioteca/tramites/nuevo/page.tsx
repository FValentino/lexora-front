import ModelForm from "@/components/ModelForm";
import type { LibraryKind } from "@/types/model";

export default async function NewLibraryTemplatePage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind } = await searchParams;
  const libraryKind: Extract<LibraryKind, "tramite" | "reporte"> = kind === "reporte" ? "reporte" : "tramite";
  const title = libraryKind === "tramite" ? "Nueva base de trámite" : "Nueva base de reporte";

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold md:text-3xl">{title}</h1>
      <p className="mb-4 max-w-3xl text-sm text-slate-600">
        Esta base es reutilizable y no corresponde a un caso concreto. Usá marcadores como {"{{NOMBRE_CLIENTE}}"} en el documento; desde un caso podrás revisar los datos sugeridos con sus citas y generar un borrador.
      </p>
      <div className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-10">
        <ModelForm initialLibraryKind={libraryKind} />
      </div>
    </>
  );
}
