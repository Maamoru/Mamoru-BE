import { Router } from "express";
import swaggerUi from "swagger-ui-express";

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Mamoru API",
    version: "0.2.0",
    description:
      "Backend API, Better Auth session layer, and IoT MQTT bridge for Mamoru.",
  },
  servers: [
    { url: "https://api.maamoru.my.id", description: "Production" },
    { url: "http://localhost:4001", description: "Local development" },
  ],
  tags: [
    { name: "Health", description: "Service and dependency health checks" },
    { name: "Auth", description: "Better Auth endpoints" },
    { name: "Children", description: "Child profiles and observation notes" },
    { name: "Games", description: "Game sessions and IoT device status" },
    { name: "Leaderboard", description: "Star rankings per period" },
    { name: "Settings", description: "Parent controls and screen time limits" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Check service, PostgreSQL, and MQTT health",
        responses: { "200": { description: "Healthy" } },
      },
    },
    "/api/auth/capabilities": {
      get: {
        tags: ["Auth"],
        summary: "Read enabled authentication providers",
        responses: { "200": { description: "Auth capabilities" } },
      },
    },
    "/api/children": {
      get: {
        tags: ["Children"],
        summary: "List child profiles for authenticated parent",
        responses: { "200": { description: "Child list" }, "401": { description: "Unauthorized" } },
      },
      post: {
        tags: ["Children"],
        summary: "Create a child profile",
        responses: { "201": { description: "Child created" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/children/{id}": {
      patch: {
        tags: ["Children"],
        summary: "Update child profile or interests",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Child updated" } },
      },
      delete: {
        tags: ["Children"],
        summary: "Delete child profile",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Child deleted" } },
      },
    },
    "/api/children/{id}/notes": {
      post: {
        tags: ["Children"],
        summary: "Add a parent observation note",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "201": { description: "Note created" } },
      },
    },
    "/api/games/sessions": {
      post: {
        tags: ["Games"],
        summary: "Record a completed game session and award stars",
        responses: { "201": { description: "Session saved" } },
      },
    },
    "/api/games/device-status": {
      get: {
        tags: ["Games"],
        summary: "Check MQTT and hardware controller readiness",
        responses: { "200": { description: "Device readiness" } },
      },
    },
    "/api/leaderboard": {
      get: {
        tags: ["Leaderboard"],
        summary: "Get child star rankings by period (week, month, all)",
        parameters: [{ name: "period", in: "query", schema: { type: "string", enum: ["week", "month", "all"] } }],
        responses: { "200": { description: "Leaderboard rows" } },
      },
    },
    "/api/settings": {
      get: {
        tags: ["Settings"],
        summary: "Get parent control settings",
        responses: { "200": { description: "Settings" } },
      },
      patch: {
        tags: ["Settings"],
        summary: "Update parent control settings",
        responses: { "200": { description: "Settings updated" } },
      },
    },
  },
};

export const swaggerRouter = Router();

swaggerRouter.get("/openapi.json", (_req, res) => {
  res.status(200).json(openApiSpec);
});

swaggerRouter.use(
  "/",
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec, {
    customSiteTitle: "Mamoru API Docs",
  }),
);
