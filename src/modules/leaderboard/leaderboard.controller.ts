import type { Response } from "express";
import type { AuthenticatedRequest } from "../../middleware/index.js";
import { AppError, sendList } from "../../utils/index.js";
import {
  getLeaderboard,
  type LeaderboardPeriod,
} from "./leaderboard.service.js";

export async function getLeaderboardController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.authUser?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const rawPeriod = String(req.query.period ?? "week");
  const period: LeaderboardPeriod =
    rawPeriod === "month" || rawPeriod === "all" ? rawPeriod : "week";

  const rows = await getLeaderboard(req.authUser.id, period);
  sendList(res, rows, { total: rows.length, period });
}
