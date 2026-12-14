type SelectOption = {
	value: string;
	label: string;
};

type SelectProps = {
	label: string;
	name: string;
	options: SelectOption[];
	placeholder?: string;
	required?: boolean;
	defaultValue?: string;
	disabled?: boolean;
	error?: string;
	onChange?: React.ChangeEventHandler<HTMLSelectElement>;
};

export default function Select({
	label,
	name,
	options,
	placeholder,
	required,
	defaultValue,
	disabled,
	error,
	onChange,
}: SelectProps) {
	const errorId = `${name}-error`;

	return (
		<div className="w-full flex flex-col justify-center items-center my-3">
			<label className="text-lg font-bold" htmlFor={name}>
				{label}
			</label>
			<select
				className={`w-full rounded-full p-2 border bg-white text-center text-slate-900 outline-none transition-colors focus:ring-3 disabled:opacity-50 ${error ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : "border-slate-300 focus:border-primary-mid focus:ring-primary-mid/25"}`}
				id={name}
				name={name}
				required={required}
				defaultValue={defaultValue ?? ""}
				disabled={disabled}
				onChange={onChange}
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? errorId : undefined}
			>
				{placeholder !== undefined && <option value="">{placeholder}</option>}
				{options.map((option) => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
			{error && (
				<p id={errorId} className="mt-1 text-center text-sm text-red-700">
					{error}
				</p>
			)}
		</div>
	);
}