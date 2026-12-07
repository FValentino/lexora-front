import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";
import { BookIcon } from "@/components/icons";

export default function LibraryPage() {
  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl md:text-3xl font-bold">Biblioteca</h1>
        <Link
          href="/biblioteca/nuevo"
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-accent shadow-md transition-all duration-200 ease-out hover:bg-accent-dark hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid focus-visible:ring-offset-2"
        >
          <span aria-hidden="true">+</span>
          Nuevo modelo
        </Link>
      </div>
      <EmptyState
        title="La biblioteca está vacía"
        description="Cuando se carguen recursos, van a aparecer acá"
        icon={<BookIcon />}
      />
    </>
  );
}
