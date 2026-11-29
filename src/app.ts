import "dotenv/config";
import express from "express";
import { corsMiddleware, healthRouter } from "./config/index.js";
import { errorHandler, requestLogger } from "./middleware/index.js";

const app = express();

app.use(corsMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.use("/health", healthRouter);

app.use(errorHandler);

export default app;
