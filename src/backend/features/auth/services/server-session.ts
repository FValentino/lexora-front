import { cookies } from "next/headers";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { env } from "@/backend/shared/config/env";
import { getSessionUser } from "./auth.service";
import { sessionVersionMatches, verifySession } from "./session.service";

const SESSION_COOKIE = "lexora_session";

export interface ServerPrincipal {
    userId: string;
    isPlatformAdmin: boolean;
}

export async function getServerPrincipal(): Promise<ServerPrincipal | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    if (!token) {
        return null;
    }

    const payload = verifySession(token, env.JWT_SECRET);

    if (!payload) {
        return null;
    }

    await ensureDataSource();

    const user = await getSessionUser(payload.userId);

    if (!user || !user.isActive) {
        return null;
    }

    if (!sessionVersionMatches(payload.sessionVersion, user.sessionVersion)) {
        return null;
    }

    return { userId: user.id, isPlatformAdmin: user.isPlatformAdmin };
}
