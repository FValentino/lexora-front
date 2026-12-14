import { NextResponse, type NextRequest } from "next/server";
import type { ZodError } from "zod";
import { env } from "@/backend/shared/config/env";
import { getSessionUser } from "@/backend/features/auth/services/auth.service";
import { sessionVersionMatches, verifySession } from "@/backend/features/auth/services/session.service";

export const SESSION_COOKIE = "lexora_session";

export function isProduction(): boolean {
    return env.NODE_ENV === "production";
}

export function errorResponse(
    status: number,
    code: string,
    message: string,
    details?: unknown,
): NextResponse {
    const body: { error: { code: string; message: string; details?: unknown } } = {
        error: { code, message },
    };

    if (details !== undefined) {
        body.error.details = details;
    }

    return NextResponse.json(body, { status });
}

export function validationError(error: ZodError): NextResponse {
    const details = error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
    }));

    return errorResponse(400, "VALIDATION_ERROR", "Invalid request data", details);
}

export async function readJsonBody(
    request: NextRequest,
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
    try {
        const data: unknown = await request.json();

        return { ok: true, data };
    } catch {
        return { ok: false, response: errorResponse(400, "VALIDATION_ERROR", "Invalid request data") };
    }
}

export async function requireSession(
    request: NextRequest,
): Promise<
    { ok: true; userId: string; isPlatformAdmin: boolean }
    | { ok: false; response: NextResponse }
> {
    const token = request.cookies.get(SESSION_COOKIE)?.value;

    if (!token) {
        return { ok: false, response: errorResponse(401, "UNAUTHORIZED", "Authentication required") };
    }

    const payload = verifySession(token, env.JWT_SECRET);

    if (!payload) {
        return { ok: false, response: errorResponse(401, "UNAUTHORIZED", "Invalid or expired session") };
    }

    const user = await getSessionUser(payload.userId);

    if (!user || !user.isActive) {
        return { ok: false, response: errorResponse(401, "UNAUTHORIZED", "La sesión ya no es válida") };
    }

    if (!sessionVersionMatches(payload.sessionVersion, user.sessionVersion)) {
        return { ok: false, response: errorResponse(401, "UNAUTHORIZED", "La sesión fue revocada") };
    }

    return { ok: true, userId: user.id, isPlatformAdmin: user.isPlatformAdmin };
}
