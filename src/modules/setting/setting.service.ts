import { z } from "zod";
import { prisma } from "../../config/index.js";
import { AppError } from "../../utils/index.js";

export const updateSettingSchema = z.object({
  caregiverName: z.string().trim().min(2).max(80).optional(),
  dailyLimitMinutes: z.number().int().min(10).max(60).optional(),
  soundEnabled: z.boolean().optional(),
  voiceoverEnabled: z.boolean().optional(),
  parentPinEnabled: z.boolean().optional(),
  parentPin: z.string().regex(/^\d{4}$/, "PIN must be 4 digits").optional(),
});

export async function getParentSetting(userId: string) {
  return prisma.msParentSetting.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
}

export async function updateParentSetting(userId: string, rawInput: unknown) {
  const parsed = updateSettingSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError("Invalid settings payload", 400, parsed.error.flatten());
  }

  const { caregiverName, ...settingData } = parsed.data;

  if (caregiverName !== undefined) {
    await prisma.msUser.update({
      where: { id: userId },
      data: { name: caregiverName },
    });
  }

  const updated = await prisma.msParentSetting.upsert({
    where: { userId },
    create: {
      userId,
      ...settingData,
    },
    update: settingData,
  });

  if (settingData.dailyLimitMinutes !== undefined) {
    await prisma.msChild.updateMany({
      where: { userId },
      data: { dailyLimit: settingData.dailyLimitMinutes },
    });
  }

  return updated;
}
