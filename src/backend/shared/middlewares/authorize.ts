import type { NextFunction, Request, Response } from "express";
import { isAdmin } from "../authorization/authorization.service";
import { sendError } from "../utils/api-error";

export function authorize(_req: Request, res: Response, next: NextFunction) {
    const principal = res.locals.principal;

    if (!principal || !isAdmin(principal)) {
        return sendError(res, 403, "FORBIDDEN", "No tenés permisos");
    }

    next();
}
