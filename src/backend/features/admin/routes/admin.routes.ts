import { Router } from "express";
import { Router as ExpressRouter } from "express";
import { authenticate } from "../../../shared/middlewares/authenticate";
import { authorize } from "../../../shared/middlewares/authorize";
import { getAdminDashboard } from "../controllers/admin.controller";


const router: ExpressRouter = Router();

router.get('/', authenticate, authorize, getAdminDashboard);

export default router;