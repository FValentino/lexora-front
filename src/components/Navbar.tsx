"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { useState } from "react";

const baseLinks = [
	{ href: "/casos", label: "Casos" },
	{ href: "/documentos", label: "Documentos" },
	{ href: "/biblioteca", label: "Biblioteca" }
]

const adminLinks = [
	{ href: "/admin/usuarios", label: "Usuarios" },
	{ href: "/admin/categorias", label: "Categorías" },
]

type NavbarProps = {
	isPlatformAdmin?: boolean;
};

export default function Navbar({ isPlatformAdmin = false }: NavbarProps) {
	const pathname = usePathname();
	const links = isPlatformAdmin ? [...baseLinks, ...adminLinks] : baseLinks;
	const router = useRouter();
	const [isLoggingOut, setIsLoggingOut] = useState(false);
	const [logoutError, setLogoutError] = useState<string | null>(null);

	async function handleLogout() {
		setIsLoggingOut(true);
		setLogoutError(null);

		try {
			const response = await fetch("/api/v1/auth/logout", {
				method: "POST",
				credentials: "include",
			});

			if (!response.ok) {
				throw new Error("No se pudo cerrar sesión. Intenta de nuevo.");
			}

			router.replace("/login");
			router.refresh();
		} catch (error) {
			setLogoutError(
				error instanceof Error ? error.message : "No se pudo conectar con el servidor",
			);
		} finally {
			setIsLoggingOut(false);
		}
	}

	return (
		<nav className="max-w-5xl mx-auto flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-8">
			<span className="flex items-center gap-2 text-lg font-bold text-primary">
				<Image src="/logo/balanza-navy.svg" alt="" width={28} height={28} />
				Lexora
			</span>

			<div className="flex flex-wrap items-center gap-2">
				<div className="flex gap-2">
					{links.map((link) => {
						const isActive = pathname.startsWith(link.href);

						return (
							<Link
								key={link.href}
								href={link.href}
								aria-current={isActive ? "page" : undefined}
								className={`rounded-full px-4 py-1.5 text-sm transition-colors ${isActive ? "bg-primary-light text-primary font-semibold" : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"}`}>
								{link.label}
							</Link>
						);
					})}
				</div>
				<button
					type="button"
					onClick={handleLogout}
					disabled={isLoggingOut}
					className="rounded-full px-4 py-1.5 text-sm text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-wait disabled:opacity-60"
				>
					{isLoggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
				</button>
			</div>
			{logoutError && (
				<p role="alert" className="text-sm text-red-600">
					{logoutError}
				</p>
			)}
		</nav>
	);
}