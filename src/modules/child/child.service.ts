import { z } from "zod";
import { prisma } from "../../config/index.js";
import { AppError } from "../../utils/index.js";

const mascotSchema = z.enum(["GIRAFFE", "DINO", "KOALA"]);

export const createChildSchema = z.object({
  name: z.string().trim().min(1).max(80),
  age: z.number().int().min(2).max(10).default(5),
  mascot: mascotSchema.default("GIRAFFE"),
  dailyLimit: z.number().int().min(10).max(60).default(20),
});

export const updateChildSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  age: z.number().int().min(2).max(10).optional(),
  mascot: mascotSchema.optional(),
  dailyLimit: z.number().int().min(10).max(60).optional(),
  interests: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
});

export const createObservationNoteSchema = z.object({
  content: z.string().trim().min(1).max(500),
});

export async function listChildren(userId: string) {
  return prisma.msChild.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: {
      sessions: {
        orderBy: { playedAt: "desc" },
        take: 100,
      },
      observationNotes: {
        orderBy: { createdAt: "desc" },
        take: 50,
      },
    },
  });
}

export async function createChild(userId: string, rawInput: unknown) {
  const parsed = createChildSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError("Invalid child payload", 400, parsed.error.flatten());
  }

  return prisma.msChild.create({
    data: {
      userId,
      name: parsed.data.name,
      age: parsed.data.age,
      mascot: parsed.data.mascot,
      dailyLimit: parsed.data.dailyLimit,
    },
    include: {
      sessions: true,
      observationNotes: true,
    },
  });
}

export async function updateChild(
  userId: string,
  childId: string,
  rawInput: unknown,
) {
  const parsed = updateChildSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError("Invalid child update payload", 400, parsed.error.flatten());
  }

  const existing = await prisma.msChild.findFirst({
    where: { id: childId, userId },
  });
  if (!existing) {
    throw new AppError("Child profile not found", 404);
  }

  return prisma.msChild.update({
    where: { id: childId },
    data: parsed.data,
    include: {
      sessions: {
        orderBy: { playedAt: "desc" },
        take: 100,
      },
      observationNotes: {
        orderBy: { createdAt: "desc" },
        take: 50,
      },
    },
  });
}

export async function deleteChild(userId: string, childId: string) {
  const existing = await prisma.msChild.findFirst({
    where: { id: childId, userId },
  });
  if (!existing) {
    throw new AppError("Child profile not found", 404);
  }

  await prisma.msChild.delete({ where: { id: childId } });
  return { deleted: true, id: childId };
}

export async function addObservationNote(
  userId: string,
  childId: string,
  rawInput: unknown,
) {
  const parsed = createObservationNoteSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError("Invalid note payload", 400, parsed.error.flatten());
  }

  const existing = await prisma.msChild.findFirst({
    where: { id: childId, userId },
  });
  if (!existing) {
    throw new AppError("Child profile not found", 404);
  }

  return prisma.trObservationNote.create({
    data: {
      childId,
      userId,
      content: parsed.data.content,
    },
  });
}
