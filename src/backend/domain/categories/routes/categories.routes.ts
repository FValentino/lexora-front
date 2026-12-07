
import { Router } from "express";
import type { Router as ExpressRouter } from "express";

import { authenticate } from "../../../shared/middlewares/authenticate.js";
import { authorize } from "../../../shared/middlewares/authorize.js";
import { validate } from "../../../shared/middlewares/validate.js";
import { createCategorySchema, updateCategorySchema } from "../schemas/categories.schema.js";

import {
    getCategoriesController,
    createCategoryController,
    updateCategoryController
} from "../controllers/categories.controller.js";

const router: ExpressRouter = Router();

router.use(authenticate);

router.get("/", getCategoriesController);
router.post("/", authorize, validate(createCategorySchema), createCategoryController);
router.patch("/:categoryId", authorize, validate(updateCategorySchema), updateCategoryController);

export default router;
