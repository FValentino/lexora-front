import Link from "next/link";
import CaseList from "@/components/CaseList";

export default function CasesPage() {
    return (
        <>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-2xl md:text-3xl font-bold">Casos</h1>
                <Link
                    href="/casos/nuevo"
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-accent shadow-md transition-all duration-200 ease-out hover:bg-accent-dark hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid focus-visible:ring-offset-2"
                >
                    <span aria-hidden="true">+</span>
                    Nuevo caso
                </Link>
            </div>
            <CaseList />
        </>
    );
}