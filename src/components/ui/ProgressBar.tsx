type ProgressBarProps = {
  value: number;
  label: string;
};

export default function ProgressBar({ value, label }: ProgressBarProps) {
  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className="h-full rounded-full bg-primary-mid transition-[width] duration-200"
          style={{ width: `${value}%` }}
        />
      </div>
      <span aria-hidden="true" className="w-10 text-right text-sm font-medium text-slate-600">
        {value}%
      </span>
    </div>
  );
}