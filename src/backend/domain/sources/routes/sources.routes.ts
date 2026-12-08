import { Router } from "express";
import {
    listSources,
    createSourceController,
    getSource,
    editSource,
    removeSource
} from "../controllers/sources.controller";
import { authenticate } from "../../../shared/middlewares/authenticate";
import { validate } from "../../../shared/middlewares/validate";
import { createSourceSchema, updateSourceSchema } from "../schemas/sources.schema";

const router: Router = Router();

router.use(authenticate);

router.get("/", listSources);
router.post("/", validate(createSourceSchema), createSourceController);
router.get("/:sourceId", getSource);
router.patch("/:sourceId", validate(updateSourceSchema), editSource);
router.delete("/:sourceId", removeSource);

export default router;