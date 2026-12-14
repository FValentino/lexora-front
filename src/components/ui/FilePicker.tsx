"use client";

type FilePickerProps = {
  id: string;
  label: string;
  hint: string;
  accept: readonly string[];
  error?: string | null;
  disabled?: boolean;
  onSelect: (file: File) => void;
};

export default function FilePicker({ id, label, hint, accept, error, disabled, onSelect }: FilePickerProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (file) onSelect(file);

    event.target.value = "";
  }

  return (
    <div>
      <label
        htmlFor={id}
        className={`flex flex-col items-center gap-1 rounded-2xl border border-dashed px-6 py-6 text-center transition-colors hover:border-primary-mid hover:bg-primary-light focus-within:ring-2 focus-within:ring-primary-mid ${error ? "border-red-500" : "border-slate-300"} ${disabled ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
      >
        <span className="font-medium text-primary">{label}</span>
        <span id={hintId} className="text-sm text-slate-500">
          {hint}
        </span>
        <input
          id={id}
          type="file"
          accept={accept.join(",")}
          onChange={handleChange}
          disabled={disabled}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          aria-invalid={error ? true : undefined}
          className="sr-only"
        />
      </label>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}