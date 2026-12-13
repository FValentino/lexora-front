type EmptyStateProps = {
    title: string;
    description?: string;
    icon?: React.ReactNode;
    action?: React.ReactNode;
    tone?: "default" | "error";
};

export default function EmptyState({ title, description, icon, action, tone = "default" }: EmptyStateProps) {
    const isError = tone === "error";

    return (
        <div
            role={isError ? "alert" : undefined}
            className={`flex flex-col items-center gap-1 rounded-2xl border border-dashed bg-white px-6 py-12 text-center ${isError ? "border-red-200" : "border-slate-300"}`}
        >
            {icon && (
                <div
                    className={`mb-4 flex size-14 items-center justify-center rounded-2xl ${isError ? "bg-red-50 text-red-600" : "bg-primary-light text-primary"}`}
                >
                    {icon}
                </div>
            )}
            <p className="font-medium text-slate-900">{title}</p>
            {description && <p className="text-sm text-slate-500">{description}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}