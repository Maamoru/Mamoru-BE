import { prisma } from "../../config/index.js";

export type LeaderboardPeriod = "week" | "month" | "all";

export async function getLeaderboard(
  userId: string,
  period: LeaderboardPeriod = "week",
) {
  const orderField =
    period === "month"
      ? "starsMonth"
      : period === "all"
        ? "starsAll"
        : "starsWeek";

  const rows = await prisma.msChild.findMany({
    where: { userId },
    orderBy: [{ [orderField]: "desc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      age: true,
      mascot: true,
      level: true,
      streak: true,
      starsWeek: true,
      starsMonth: true,
      starsAll: true,
      unlockedBadges: true,
    },
  });

  return rows.map((row, index) => ({
    rank: index + 1,
    ...row,
    stars: row[orderField],
  }));
}
