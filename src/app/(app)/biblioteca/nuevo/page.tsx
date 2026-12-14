import ModelForm from "@/components/ModelForm";

export default function NewModelPage() {
  return (
    <>
      <h1 className="text-2xl md:text-3xl font-bold mb-4">Nuevo modelo</h1>
      <p className="mb-4 max-w-3xl text-sm text-slate-600">
        Un modelo es una plantilla jurídica reutilizable: reúne un contenido base, su propósito,
        cuándo usarlo, sus límites y las fuentes que lo respaldan. No es un expediente de un caso concreto.
      </p>
      <div className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-10">
        <ModelForm />
      </div>
    </>
  );
}