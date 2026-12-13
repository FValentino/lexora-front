import { NextResponse, type NextRequest } from "next/server";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { loginSchema } from "@/backend/features/auth/schemas/auth.schema";
import { loginUser } from "@/backend/features/auth/services/auth.service";
import { sessionCookieOptions } from "@/backend/features/auth/services/session.service";
import {
    SESSION_COOKIE,
    errorResponse,
    isProduction,
    readJsonBody,
    validationError,
} from "../_auth-http";

export async function POST(request: NextRequest): Promise<NextResponse> {
    const body = await readJsonBody(request);

    if (!body.ok) {
        return body.response;
    }

    const parsed = loginSchema.safeParse(body.data);

    if (!parsed.success) {
        return validationError(parsed.error);
    }

    try {
        await ensureDataSource();

        const result = await loginUser(parsed.data);

        const response = NextResponse.json(
            { message: "Login exitoso", user: result.user },
            { status: 200 },
        );

        const cookieOptions = sessionCookieOptions(isProduction());

        response.cookies.set(SESSION_COOKIE, result.token, {
            httpOnly: cookieOptions.httpOnly,
            secure: cookieOptions.secure,
            sameSite: cookieOptions.sameSite,
            maxAge: Math.floor(cookieOptions.maxAge / 1000),
        });

        return response;
    } catch (error) {
        if (error instanceof Error && error.message === "Credenciales inválidas") {
            return errorResponse(401, "INVALID_CREDENTIALS", "Invalid email or password");
        }

        console.error(error);

        return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error interno del servidor");
    }
}
