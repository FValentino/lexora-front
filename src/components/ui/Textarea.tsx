type TextareaProps = {
	label: string;
	name: string;
	rows?: number;
	placeholder?: string;
	required?: boolean;
	defaultValue?: string;
	error?: string;
};

export default function Textarea({
	label,
	name,
	rows = 4,
	placeholder,
	required,
	defaultValue,
	error,
}: TextareaProps) {
	const errorId = `${name}-error`;

	return (
		<div className="w-full flex flex-col justify-center items-center my-3">
			<label className="text-lg font-bold" htmlFor={name}>
				{label}
			</label>
			<textarea
				className={`w-full rounded-2xl p-3 border bg-white text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:ring-3 ${error ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : "border-slate-300 focus:border-primary-mid focus:ring-primary-mid/25"}`}
				id={name}
				name={name}
				rows={rows}
				placeholder={placeholder}
				required={required}
				defaultValue={defaultValue}
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? errorId : undefined}
			/>
			{error && (
				<p id={errorId} className="mt-1 w-full text-sm text-red-700">
					{error}
				</p>
			)}
		</div>
	);
}
