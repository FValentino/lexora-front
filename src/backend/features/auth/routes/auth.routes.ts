import { Router } from "express";
import type { Router as ExpressRouter } from "express";
import { login, getMe, logout, changePasswordController } from "../controllers/auth.controller";
import { authenticate } from "../../../shared/middlewares/authenticate";
import { validate } from "../../../shared/middlewares/validate";
import { changePasswordSchema, loginSchema } from "../schemas/auth.schema";

const router: ExpressRouter = Router();

router.post('/login', validate(loginSchema), login);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);
router.patch('/password', authenticate, validate(changePasswordSchema), changePasswordController);
export default router;