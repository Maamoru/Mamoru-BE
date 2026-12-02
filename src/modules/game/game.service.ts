import { z } from "zod";
import {
  getLastDeviceHeartbeatAt,
  getMqttClient,
  isHardwareDeviceOnline,
  isMqttConnected,
  prisma,
} from "../../config/index.js";
import { AppError } from "../../utils/index.js";

export const createGameSessionSchema = z.object({
  childId: z.string().min(1),
  gameMode: z.enum(["TEAJI", "FEED_MASCOT", "COLOR_TRAIN"]),
  score: z.number().int(),
  maxScore: z.number().int().positive(),
  accuracy: z.number().int().min(0).max(100),
  durationSeconds: z.number().int().min(1).max(3600),
  roundsData: z.unknown().optional(),
});

function computeConsecutiveStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;

  const uniqueDays = Array.from(
    new Set(dates.map((d) => d.toISOString().slice(0, 10))),
  ).sort((a, b) => (a > b ? -1 : 1));

  let streak = 1;
  for (let i = 1; i < uniqueDays.length; i += 1) {
    const prev = new Date(`${uniqueDays[i - 1]}T00:00:00Z`).getTime();
    const curr = new Date(`${uniqueDays[i]}T00:00:00Z`).getTime();
    const diffDays = Math.round((prev - curr) / 86_400_000);
    if (diffDays === 1) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
}

export async function recordGameSession(userId: string, rawInput: unknown) {
  const parsed = createGameSessionSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError(
      "Invalid game session payload",
      400,
      parsed.error.flatten(),
    );
  }

  const {
    childId,
    gameMode,
    score,
    maxScore,
    accuracy,
    durationSeconds,
    roundsData,
  } = parsed.data;

  const child = await prisma.msChild.findFirst({
    where: { id: childId, userId },
  });
  if (!child) {
    throw new AppError("Child profile not found", 404);
  }

  const starsEarned = Math.max(
    5,
    Math.round((Math.max(0, score) / maxScore) * 15),
  );

  const session = await prisma.trGameSession.create({
    data: {
      childId,
      gameMode,
      score,
      maxScore,
      accuracy,
      durationSeconds,
      starsEarned,
      roundsData: roundsData !== undefined ? (roundsData as object) : undefined,
    },
  });

  const allSessions = await prisma.trGameSession.findMany({
    where: { childId },
    select: {
      playedAt: true,
      durationSeconds: true,
      starsEarned: true,
    },
    orderBy: { playedAt: "desc" },
  });

  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);
  const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
  const monthAgo = new Date(now.getTime() - 30 * 86_400_000);

  const todaySeconds = allSessions
    .filter((item) => item.playedAt.toISOString().slice(0, 10) === todayKey)
    .reduce((sum, item) => sum + item.durationSeconds, 0);
  const dailyMinutes = Math.min(
    child.dailyLimit,
    Math.max(1, Math.ceil(todaySeconds / 60)),
  );

  const starsWeek = allSessions
    .filter((item) => item.playedAt >= weekAgo)
    .reduce((sum, item) => sum + item.starsEarned, 0);
  const starsMonth = allSessions
    .filter((item) => item.playedAt >= monthAgo)
    .reduce((sum, item) => sum + item.starsEarned, 0);
  const starsAll = allSessions.reduce((sum, item) => sum + item.starsEarned, 0);
  const streak = computeConsecutiveStreak(
    allSessions.map((item) => item.playedAt),
  );

  const nextBadges = new Set(child.unlockedBadges);
  if (gameMode === "TEAJI") {
    nextBadges.add("sahabat-jerapah");
  }
  if (gameMode === "FEED_MASCOT") {
    nextBadges.add("pelompat-lincah");
  }
  if (streak >= 5) {
    nextBadges.add("rajin-5-hari");
  }
  if (starsAll >= 300) {
    nextBadges.add("bintang-super");
  }

  const motorikDelta = gameMode === "TEAJI" ? 2 : 1;
  const fokusDelta = gameMode === "TEAJI" ? 2 : 1;
  const sekuensiasiDelta = gameMode === "COLOR_TRAIN" ? 3 : 1;
  const warnaDelta = gameMode === "FEED_MASCOT" ? 3 : 1;

  const updatedChild = await prisma.msChild.update({
    where: { id: childId },
    data: {
      starsWeek,
      starsMonth,
      starsAll,
      streak,
      dailyMinutes,
      level: Math.max(1, Math.floor(starsAll / 150) + 1),
      motorikScore: Math.min(100, child.motorikScore + motorikDelta),
      fokusScore: Math.min(100, child.fokusScore + fokusDelta),
      sekuensiasiScore: Math.min(100, child.sekuensiasiScore + sekuensiasiDelta),
      warnaScore: Math.min(100, child.warnaScore + warnaDelta),
      unlockedBadges: Array.from(nextBadges),
    },
    include: {
      sessions: {
        orderBy: { playedAt: "desc" },
        take: 10,
      },
      observationNotes: {
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  const mqttClient = getMqttClient();
  if (mqttClient?.connected) {
    mqttClient.publish(
      `mamoru/session/${gameMode.toLowerCase()}/completed`,
      JSON.stringify({
        sessionId: session.id,
        childId,
        gameMode,
        score,
        starsEarned,
      }),
    );
  }

  return { session, child: updatedChild };
}

export function getDeviceReadiness() {
  const mqttReady = isMqttConnected();
  const hardwareOnline = isHardwareDeviceOnline();

  return {
    appMode: process.env.APP_MODE === "production" ? "production" : "demo",
    mqttConnected: mqttReady,
    hardwareOnline,
    lastHeartbeatAt: getLastDeviceHeartbeatAt(),
    devices: [
      {
        key: "GAME_1_2_BUTTONS",
        name: "Mamoru 4-Button IoT Controller (Kedai Teaji & Pesta Makan)",
        modes: ["TEAJI", "FEED_MASCOT"],
        status: hardwareOnline ? "READY" : mqttReady ? "STANDBY" : "OFFLINE",
      },
      {
        key: "GAME_3_BALL_SENSOR",
        name: "Mamoru Color Train Ball Sensor (Gerbong Warna)",
        modes: ["COLOR_TRAIN"],
        status: "COMING_SOON",
      },
    ],
  };
}
