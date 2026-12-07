import { NextResponse, type NextRequest } from "next/server";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { getCurrentUser } from "@/backend/features/auth/services/auth.service";
import { errorResponse, requireSession } from "../_auth-http";

export async function GET(request: NextRequest): Promise<NextResponse> {
    try {
        await ensureDataSource();

        const auth = await requireSession(request);

        if (!auth.ok) {
            return auth.response;
        }

        const user = await getCurrentUser(auth.userId);

        return NextResponse.json(user, { status: 200 });
    } catch (error) {
        if (error instanceof Error && error.message === "Usuario no encontrado") {
            return errorResponse(401, "UNAUTHORIZED", "La sesión ya no es válida");
        }

        console.error(error);

        return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error interno del servidor");
    }
}
