import "dotenv/config";
import { toNodeHandler } from "better-auth/node";
import express from "express";
import {
  auth,
  corsMiddleware,
  healthRouter,
  isGoogleAuthEnabled,
  swaggerRouter,
} from "./config/index.js";
import { errorHandler, requestLogger } from "./middleware/index.js";
import {
  childRouter,
  contactRouter,
  gameRouter,
  leaderboardRouter,
  settingRouter,
} from "./modules/index.js";

const app = express();

app.set("trust proxy", 1);
app.use(corsMiddleware);

app.get("/api/auth/capabilities", (_req, res) => {
  res.status(200).json({
    data: {
      emailPassword: true,
      googleOAuth: isGoogleAuthEnabled,
    },
  });
});

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.use("/docs", swaggerRouter);
app.use("/health", healthRouter);
app.use("/api/contact", contactRouter);
app.use("/api/children", childRouter);
app.use("/api/games", gameRouter);
app.use("/api/leaderboard", leaderboardRouter);
app.use("/api/settings", settingRouter);

app.use(errorHandler);

export default app;
