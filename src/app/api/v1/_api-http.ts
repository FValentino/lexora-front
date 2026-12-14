import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import type { Principal } from "@/backend/shared/authorization/authorization.service";
import { errorResponse, requireSession } from "./auth/_auth-http";
import type { NextRequest, NextResponse } from "next/server";

export async function requireApiPrincipal(
    request: NextRequest,
): Promise<
    { ok: true; principal: Principal }
    | { ok: false; response: NextResponse }
> {
    try {
        await ensureDataSource();

        const session = await requireSession(request);

        if (!session.ok) {
            return session;
        }

        return {
            ok: true,
            principal: {
                userId: session.userId,
                isPlatformAdmin: session.isPlatformAdmin,
            },
        };
    } catch (error) {
        console.error(error);
        return {
            ok: false,
            response: errorResponse(500, "INTERNAL_SERVER_ERROR", "Error interno del servidor"),
        };
    }
}

export function apiError(error: unknown, message: string): NextResponse {
    console.error(error);
    return errorResponse(500, "INTERNAL_SERVER_ERROR", message);
}
