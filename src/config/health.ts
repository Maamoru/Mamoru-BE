import { Router } from "express";
import { checkDatabaseHealth } from "./db.js";
import { isMqttConnected } from "./mqtt.js";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  const database = await checkDatabaseHealth();
  const mqtt = isMqttConnected();

  res.status(200).json({
    data: {
      status: "ok",
      service: "mamoru-be",
      timestamp: new Date().toISOString(),
      dependencies: {
        database,
        mqtt,
      },
    },
  });
});
