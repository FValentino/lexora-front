
import { Router } from "express";
import type { Router as ExpressRouter } from "express";

import { authenticate } from "../../../shared/middlewares/authenticate";
import { getJurisdictionsController } from "../controllers/jurisdictions.controller";

const router: ExpressRouter = Router();

router.use(authenticate);

router.get("/", getJurisdictionsController);

export default router;
