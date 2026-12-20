import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/authorization.middleware.js";
import { validate } from "../../middlewares/zod.middleware.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { bijuWorkController } from "./biju-work.controller.js";
import { bijuWorkIdSchema, bijuWorkQuerySchema, createBijuWorkSchema, updateBijuWorkSchema } from "./biju-work.schema.js";

const router = Router();
router.get("/", authenticate, authorize("biju-work:read"), validate(bijuWorkQuerySchema, "query"), asyncHandler(bijuWorkController.list));
router.post("/", authenticate, authorize("biju-work:create"), validate(createBijuWorkSchema), asyncHandler(bijuWorkController.create));
router.patch("/:id", authenticate, authorize("biju-work:update"), validate(bijuWorkIdSchema, "params"), validate(updateBijuWorkSchema), asyncHandler(bijuWorkController.update));
export default router;
