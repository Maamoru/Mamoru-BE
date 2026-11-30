import { z } from "zod";
import { prisma } from "../../config/index.js";
import { AppError } from "../../utils/index.js";

export const createContactMessageSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(5).max(2000),
});

export async function createContactMessage(rawInput: unknown) {
  const parsed = createContactMessageSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError(
      "Invalid contact payload",
      400,
      parsed.error.flatten(),
    );
  }

  return prisma.trContactMessage.create({
    data: parsed.data,
  });
}
