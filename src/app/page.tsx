import { getServerPrincipal } from "@/backend/features/auth/services/server-session";
import { redirect } from "next/navigation";

export const instant = false;

export default async function HomePage() {
    const principal = await getServerPrincipal();

    redirect(principal ? "/casos" : "/login");
}
