import { Router } from "express";
import { requireAuth } from "../../middleware/index.js";
import { asyncHandler } from "../../utils/index.js";
import { getLeaderboardController } from "./leaderboard.controller.js";

const router = Router();

router.use(requireAuth);
router.get("/", asyncHandler(getLeaderboardController));

export default router;
