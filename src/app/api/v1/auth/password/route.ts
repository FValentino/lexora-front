import { NextResponse, type NextRequest } from "next/server";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { changePasswordSchema } from "@/backend/features/auth/schemas/auth.schema";
import { changePassword } from "@/backend/features/auth/services/auth.service";
import {
    errorResponse,
    readJsonBody,
    requireSession,
    validationError,
} from "../_auth-http";

export async function PATCH(request: NextRequest): Promise<NextResponse> {
    try {
        await ensureDataSource();

        const auth = await requireSession(request);

        if (!auth.ok) {
            return auth.response;
        }

        const body = await readJsonBody(request);

        if (!body.ok) {
            return body.response;
        }

        const parsed = changePasswordSchema.safeParse(body.data);

        if (!parsed.success) {
            return validationError(parsed.error);
        }

        await changePassword(auth.userId, parsed.data);

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        if (error instanceof Error && error.message === "La contraseña actual es incorrecta") {
            return errorResponse(422, "INVALID_CURRENT_PASSWORD", "Current password is incorrect");
        }

        console.error(error);

        return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error interno del servidor");
    }
}
