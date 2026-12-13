import { Router } from "express";
import type { Router as ExpressRouter } from "express";

import { authenticate } from "../../../shared/middlewares/authenticate";
import { verifyCaseMembership } from "../middlewares/verifyCaseMembership";
import { getCaseController } from "../controllers/cases.controller";

const router: ExpressRouter = Router();

router.use(authenticate);
router.get("/:caseId", verifyCaseMembership, getCaseController);

export default router;
