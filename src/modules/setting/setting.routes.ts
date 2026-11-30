import { Router } from "express";
import { requireAuth } from "../../middleware/index.js";
import { asyncHandler } from "../../utils/index.js";
import {
  getSettingController,
  updateSettingController,
} from "./setting.controller.js";

const router = Router();

router.use(requireAuth);
router.get("/", asyncHandler(getSettingController));
router.patch("/", asyncHandler(updateSettingController));

export default router;
