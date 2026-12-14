import SourceLibrary from "@/components/SourceLibrary";

export default function SourcesPage() {
  return (
    <>
      <h1 className="mb-2 text-2xl font-bold md:text-3xl">Fuentes de información</h1>
      <p className="mb-5 max-w-3xl text-sm text-slate-600">
        Biblioteca compartida de enlaces y archivos de referencia para respaldar modelos jurídicos.
      </p>
      <SourceLibrary />
    </>
  );
}
