"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/biblioteca", label: "Modelos", section: "modelos" },
  { href: "/biblioteca/fuentes", label: "Fuentes", section: "fuentes" },
  { href: "/biblioteca/tramites", label: "Trámites y reportes", section: "tramites" },
] as const;

export default function LibraryNavigation() {
  const pathname = usePathname();
  const currentSection = pathname.startsWith("/biblioteca/fuentes")
    ? "fuentes"
    : pathname.startsWith("/biblioteca/tramites")
      ? "tramites"
      : "modelos";

  return (
    <nav aria-label="Secciones de la biblioteca" className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
      {links.map((link) => {
        const active = currentSection === link.section;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              active
                ? "bg-primary text-white"
                : "bg-slate-100 text-slate-700 hover:bg-primary-light hover:text-primary"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
