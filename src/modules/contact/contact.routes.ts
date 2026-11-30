import { Router } from "express";
import { asyncHandler } from "../../utils/index.js";
import { createContactMessageController } from "./contact.controller.js";

const router = Router();

router.post("/", asyncHandler(createContactMessageController));

export default router;
