import ModelForm from "@/components/ModelForm";

export default function NewModelPage() {
  return (
    <>
      <h1 className="text-2xl md:text-3xl font-bold mb-4">Nuevo modelo</h1>
      <div className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-10">
        <ModelForm />
      </div>
    </>
  );
}