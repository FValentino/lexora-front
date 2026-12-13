
import { Router } from "express";
import type { Router as ExpressRouter } from "express";

import { authenticate } from "../../../shared/middlewares/authenticate";
import { validate } from "../../../shared/middlewares/validate";
import {
    createModelSchema,
    reviewModelSchema,
    updateModelSchema,
    updateModelVisibilitySchema,
} from "../schemas/models.schema";

import {
    getModelsController,
    getModelByIdController,
    createModelController,
    updateModelController,
    updateModelVisibilityController,
    reviewModelController
} from "../controllers/models.controller";

import {
    listModelSources,
    associateSource,
    disassociateSource
} from "../controllers/model-sources.controller";

const router: ExpressRouter = Router();

router.use(authenticate);

router.get("/", getModelsController);
router.get("/:modelId", getModelByIdController);
router.post("/", validate(createModelSchema), createModelController);
router.patch("/:modelId", validate(updateModelSchema), updateModelController);
router.patch("/:modelId/visibility", validate(updateModelVisibilitySchema), updateModelVisibilityController);
router.patch("/:modelId/review", validate(reviewModelSchema), reviewModelController);

router.get("/:modelId/sources", listModelSources);
router.post("/:modelId/sources", associateSource);
router.delete("/:modelId/sources/:sourceId", disassociateSource);

export default router;
