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
};

export default function Select({
	label,
	name,
	options,
	placeholder,
	required,
	defaultValue,
	disabled,
}: SelectProps) {
	return (
		<div className="w-full flex flex-col justify-center items-center my-3">
			<label className="text-lg font-bold" htmlFor={name}>
				{label}
			</label>
			<select
				className="w-full rounded-full p-2 border border-slate-300 bg-white text-center text-slate-900 outline-none transition-colors focus:border-primary-mid focus:ring-3 focus:ring-primary-mid/25 disabled:opacity-50"
				id={name}
				name={name}
				required={required}
				defaultValue={defaultValue ?? ""}
				disabled={disabled}
			>
				{placeholder !== undefined && <option value="">{placeholder}</option>}
				{options.map((option) => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
		</div>
	);
}