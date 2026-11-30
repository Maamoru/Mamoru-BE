import type { Response } from "express";
import type { AuthenticatedRequest } from "../../middleware/index.js";
import { AppError, sendList, sendSingle } from "../../utils/index.js";
import {
  addObservationNote,
  createChild,
  deleteChild,
  listChildren,
  updateChild,
} from "./child.service.js";

function requireUserId(req: AuthenticatedRequest): string {
  if (!req.authUser?.id) {
    throw new AppError("Unauthorized", 401);
  }
  return req.authUser.id;
}

export async function getChildrenController(
  req: AuthenticatedRequest,
  res: Response,
) {
  const children = await listChildren(requireUserId(req));
  sendList(res, children, { total: children.length });
}

export async function createChildController(
  req: AuthenticatedRequest,
  res: Response,
) {
  const child = await createChild(requireUserId(req), req.body);
  sendSingle(res, child, 201);
}

export async function updateChildController(
  req: AuthenticatedRequest,
  res: Response,
) {
  const child = await updateChild(
    requireUserId(req),
    String(req.params.id),
    req.body,
  );
  sendSingle(res, child);
}

export async function deleteChildController(
  req: AuthenticatedRequest,
  res: Response,
) {
  const result = await deleteChild(requireUserId(req), String(req.params.id));
  sendSingle(res, result);
}

export async function addObservationNoteController(
  req: AuthenticatedRequest,
  res: Response,
) {
  const note = await addObservationNote(
    requireUserId(req),
    String(req.params.id),
    req.body,
  );
  sendSingle(res, note, 201);
}
