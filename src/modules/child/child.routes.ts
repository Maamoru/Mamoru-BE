import { Router } from "express";
import { requireAuth } from "../../middleware/index.js";
import { asyncHandler } from "../../utils/index.js";
import {
  addObservationNoteController,
  createChildController,
  deleteChildController,
  getChildrenController,
  updateChildController,
} from "./child.controller.js";

const router = Router();

router.use(requireAuth);
router.get("/", asyncHandler(getChildrenController));
router.post("/", asyncHandler(createChildController));
router.patch("/:id", asyncHandler(updateChildController));
router.delete("/:id", asyncHandler(deleteChildController));
router.post("/:id/notes", asyncHandler(addObservationNoteController));

export default router;
