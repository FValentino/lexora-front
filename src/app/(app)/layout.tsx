import Navbar from "@/components/Navbar";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { getServerPrincipal } from "@/backend/features/auth/services/server-session";

// The auth guard must run before rendering children, so this segment is allowed to block.
export const instant = false;

export default function AppLayout({
    children
}: {
    children: React.ReactNode;
}) {
    return (
        <Suspense fallback={<p role="status">Cargando...</p>}>
            <AuthenticatedAppLayout>{children}</AuthenticatedAppLayout>
        </Suspense>
    );
}

async function AuthenticatedAppLayout({ children }: { children: React.ReactNode }) {
    await io();
    const principal = await getServerPrincipal();

    if (!principal) {
        redirect("/login");
    }

    return (
        <>
            <header className="bg-white border-b border-neutral-200">
                <Suspense fallback={<div className="h-14" />}>
                    <Navbar isPlatformAdmin={principal.isPlatformAdmin} />
                </Suspense>
            </header>

            <main className="w-full max-w-5xl mx-auto px-4 py-6 md:px-8 md:py-10">{children}</main>
        </>
    );
}