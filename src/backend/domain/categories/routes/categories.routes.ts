
import { Router } from "express";
import type { Router as ExpressRouter } from "express";

import { authenticate } from "../../../shared/middlewares/authenticate";
import { authorize } from "../../../shared/middlewares/authorize";
import { validate } from "../../../shared/middlewares/validate";
import { createCategorySchema, updateCategorySchema } from "../schemas/categories.schema";

import {
    getCategoriesController,
    createCategoryController,
    updateCategoryController
} from "../controllers/categories.controller";

const router: ExpressRouter = Router();

router.use(authenticate);

router.get("/", getCategoriesController);
router.post("/", authorize, validate(createCategorySchema), createCategoryController);
router.patch("/:categoryId", authorize, validate(updateCategorySchema), updateCategoryController);

export default router;
