import { NextResponse, type NextRequest } from "next/server";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { env } from "@/backend/shared/config/env";
import { invalidateSessions } from "@/backend/features/auth/services/auth.service";
import {
    sessionCookieClearOptions,
    verifySession,
} from "@/backend/features/auth/services/session.service";
import { SESSION_COOKIE, errorResponse, isProduction } from "../_auth-http";

export async function POST(request: NextRequest): Promise<NextResponse> {
    try {
        await ensureDataSource();

        const token = request.cookies.get(SESSION_COOKIE)?.value;
        const payload = token ? verifySession(token, env.JWT_SECRET) : null;

        if (payload) {
            await invalidateSessions(payload.userId);
        }

        const response = new NextResponse(null, { status: 204 });
        const clearOptions = sessionCookieClearOptions(isProduction());

        response.cookies.set(SESSION_COOKIE, "", {
            httpOnly: clearOptions.httpOnly,
            secure: clearOptions.secure,
            sameSite: clearOptions.sameSite,
            maxAge: 0,
        });

        return response;
    } catch (error) {
        console.error(error);

        return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error interno del servidor");
    }
}
