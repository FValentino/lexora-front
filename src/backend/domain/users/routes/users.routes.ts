import { Router } from "express";
import { Router as ExpressRouter} from "express";

import { authenticate } from "../../../shared/middlewares/authenticate";
import { authorize } from "../../../shared/middlewares/authorize";
import { validate } from "../../../shared/middlewares/validate";
import { createUserSchema, updateUserStatusSchema } from "../schemas/users.schema";
import { listUsers, registerUser, enableUser, disableUser, updateUserStatusController } from "../controllers/users.controller";

const router: ExpressRouter = Router();

router.use(authenticate);
router.use(authorize);

router.get('/', listUsers);

router.post('/', validate(createUserSchema), registerUser);

router.patch("/:id/activate", enableUser);

router.patch("/:id/deactivate", disableUser);

router.patch("/:id/status", validate(updateUserStatusSchema), updateUserStatusController);


export default router;