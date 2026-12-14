import type { ChangeEventHandler } from "react";

type InputProps = {
	label: string;
	name: string;
	type?: "text" | "email" | "password" | "url" | "date";
	placeholder?: string;
	required?: boolean;
	defaultValue?: string;
	value?: string;
	onChange?: ChangeEventHandler<HTMLInputElement>;
	readOnly?: boolean;
	error?: string;
};

export default function Input({
	label,
	name,
	type = "text",
	placeholder,
	required,
	defaultValue,
	value,
	onChange,
	readOnly,
	error,
}: InputProps) {
	const errorId = `${name}-error`;

	return (
		<div className="w-full flex flex-col justify-center items-center my-3">
			<label className="text-lg font-bold" htmlFor={name}>
				{label}
			</label>
			<input
				className={`w-full rounded-full p-2 border bg-white text-center text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:ring-3 ${error ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : "border-slate-300 focus:border-primary-mid focus:ring-primary-mid/25"}`}
				id={name}
				name={name}
				type={type}
				placeholder={placeholder}
				required={required}
				defaultValue={defaultValue}
				value={value}
				onChange={onChange}
				readOnly={readOnly}
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? errorId : undefined}
			/>
			{error && (
				<p id={errorId} className="mt-1 text-center text-sm text-red-700">
					{error}
				</p>
			)}
		</div>
	);
}