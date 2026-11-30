import type { Response } from "express";
import type { AuthenticatedRequest } from "../../middleware/index.js";
import { AppError, sendSingle } from "../../utils/index.js";
import { getParentSetting, updateParentSetting } from "./setting.service.js";

export async function getSettingController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.authUser?.id) {
    throw new AppError("Unauthorized", 401);
  }
  const setting = await getParentSetting(req.authUser.id);
  sendSingle(res, setting);
}

export async function updateSettingController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.authUser?.id) {
    throw new AppError("Unauthorized", 401);
  }
  const setting = await updateParentSetting(req.authUser.id, req.body);
  sendSingle(res, setting);
}
