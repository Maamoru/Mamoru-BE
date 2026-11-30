import { Router } from "express";
import { requireAuth } from "../../middleware/index.js";
import { asyncHandler } from "../../utils/index.js";
import {
  getDeviceReadinessController,
  recordGameSessionController,
  streamHardwareEventsController,
} from "./game.controller.js";

const router = Router();

router.use(requireAuth);
router.post("/sessions", asyncHandler(recordGameSessionController));
router.get("/device-status", asyncHandler(getDeviceReadinessController));
router.get("/events", asyncHandler(streamHardwareEventsController));

export default router;
