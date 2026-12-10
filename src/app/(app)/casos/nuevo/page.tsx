import CaseForm from "@/components/CaseForm";
import BackLink from "@/components/ui/BackLink";

export default function NewCasePage() {
  return (
    <>
      <BackLink href="/casos">Volver a casos</BackLink>
      <h1 className="mb-4 text-2xl font-bold md:text-3xl">Nuevo caso</h1>
      <div className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-10">
        <CaseForm />
      </div>
    </>
  );
}