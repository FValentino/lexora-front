type TextareaProps = {
	label: string;
	name: string;
	rows?: number;
	placeholder?: string;
	required?: boolean;
	defaultValue?: string;
};

export default function Textarea({
	label,
	name,
	rows = 4,
	placeholder,
	required,
	defaultValue,
}: TextareaProps) {
	return (
		<div className="w-full flex flex-col justify-center items-center my-3">
			<label className="text-lg font-bold" htmlFor={name}>
				{label}
			</label>
			<textarea
				className="w-full rounded-2xl p-3 border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-primary-mid focus:ring-3 focus:ring-primary-mid/25"
				id={name}
				name={name}
				rows={rows}
				placeholder={placeholder}
				required={required}
				defaultValue={defaultValue}
			/>
		</div>
	);
}