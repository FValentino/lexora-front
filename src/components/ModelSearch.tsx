type ModelSearchProps = {
  value: string;
  onChange: (value: string) => void;
};

export default function ModelSearch({ value, onChange }: ModelSearchProps) {
  return (
    <div className="mb-4">
      <label htmlFor="model-search" className="sr-only">
        Buscar modelos
      </label>
      <input
        id="model-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar por título o resumen..."
        className="w-full rounded-full border border-slate-300 bg-white px-5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-primary-mid focus:ring-3 focus:ring-primary-mid/25"
      />
    </div>
  );
}