import type { Response } from "express";
import { mqttEvents, type HardwareButtonEvent } from "../../config/index.js";
import type { AuthenticatedRequest } from "../../middleware/index.js";
import { AppError, sendSingle } from "../../utils/index.js";
import { getDeviceReadiness, recordGameSession } from "./game.service.js";

export async function recordGameSessionController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.authUser?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const result = await recordGameSession(req.authUser.id, req.body);
  sendSingle(res, result, 201);
}

export async function getDeviceReadinessController(
  _req: AuthenticatedRequest,
  res: Response,
) {
  sendSingle(res, getDeviceReadiness());
}

export async function streamHardwareEventsController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.authUser?.id) {
    throw new AppError("Unauthorized", 401);
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const sendEvent = (event: HardwareButtonEvent) => {
    res.write(`event: button\ndata: ${JSON.stringify(event)}\n\n`);
  };

  const keepAlive = setInterval(() => {
    res.write(": ping\n\n");
  }, 20_000);

  mqttEvents.on("button", sendEvent);

  req.on("close", () => {
    clearInterval(keepAlive);
    mqttEvents.off("button", sendEvent);
    res.end();
  });
}
