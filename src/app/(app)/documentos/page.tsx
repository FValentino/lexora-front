import DocumentsOverview from "@/components/DocumentsOverview";

export default function DocumentsPage() {
  return (
    <>
      <h1 className="mb-2 text-2xl font-bold md:text-3xl">Documentos</h1>
      <p className="mb-4 text-slate-600">
        Archivos PDF asociados a los casos en los que participás.
      </p>
      <DocumentsOverview />
    </>
  );
}