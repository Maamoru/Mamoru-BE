import type { Request, Response } from "express";
import { sendSingle } from "../../utils/index.js";
import { createContactMessage } from "./contact.service.js";

export async function createContactMessageController(
  req: Request,
  res: Response,
) {
  const saved = await createContactMessage(req.body);
  sendSingle(res, saved, 201);
}
