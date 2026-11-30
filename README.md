<p align="center"><img src="https://raw.githubusercontent.com/Maamoru/Mamoru-FE/main/src/assets/brand/logo-full.png" alt="Mamoru" width="200"></p>

# Mamoru-BE

Backend API and IoT MQTT bridge for Mamoru, an interactive physical play system for early childhood (ages 3–6).

[Health check](https://api.maamoru.my.id/health) · [Organization](https://github.com/Maamoru) · [Frontend](https://github.com/Maamoru/Mamoru-FE) · [Game 1 & 2 IoT](https://github.com/Maamoru/Mamoru-Game-1-2) · [Game 3 IoT](https://github.com/Maamoru/Mamoru-Game-3)

## What it includes

- **Express TypeScript ESM base.** Layered `src/` structure with barrel exports, CORS, colored request logging with sensitive-field redaction, and centralized error handling.
- **Database foundation.** Prisma ORM configured for PostgreSQL using `Ms` (master) and `Tr` (transaction) model naming conventions.
- **MQTT client scaffold.** Configurable MQTT connection lifecycle and `/health` dependency reporting for PostgreSQL and MQTT.

Current status: backend scaffold is deployed at [api.maamoru.my.id/health](https://api.maamoru.my.id/health) with live PostgreSQL and MQTT connectivity. Domain models (`Ms*` / `Tr*`), game logic modules, and authentication routes are planned next.

## Stack

- Node.js 24, Express 5, TypeScript 5.9 (ESM / `NodeNext`)
- Prisma ORM with PostgreSQL (`@prisma/adapter-pg`, `pg`)
- MQTT (`mqtt`)

## Local setup

```powershell
npm install
Copy-Item .env.example .env
npm run db:generate
npm run dev
```

Environment variables are loaded automatically from `.env` via `dotenv/config`. The default server binds to `http://0.0.0.0:4001`.

## API endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Returns service status and PostgreSQL / MQTT connectivity |
| `GET` | `/docs` | Public | Interactive Swagger UI API documentation |
| `GET` | `/docs/openapi.json` | Public | Raw OpenAPI 3.0 JSON specification |

## Configuration

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Runtime environment (`development` or `production`) |
| `HOST` | Bind host, defaults to `0.0.0.0` |
| `PORT` | HTTP port, defaults to `4001` |
| `DATABASE_URL` | PostgreSQL connection string |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins |
| `MQTT_BROKER_URL` | MQTT broker URL (for example `mqtt://127.0.0.1:1883`) |
| `MQTT_USERNAME` | Optional MQTT broker username |
| `MQTT_PASSWORD` | Optional MQTT broker password |
| `MQTT_CLIENT_ID` | Optional MQTT client identifier |

Store real credentials in local `.env` or deployment environment variables; never commit `.env`.

## Verification

```powershell
npm run db:generate
npm run typecheck
npm run build
```

These commands verify Prisma client generation and TypeScript compilation. End-to-end game and hardware integration tests are not yet added.

## Deployment

Built with the root `Dockerfile` (multi-stage Node 24 Alpine image exposing port `4001`) and deployed via Coolify to `https://api.maamoru.my.id`.

## Project layout

```text
Mamoru-BE/
├── Dockerfile
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── prisma.config.ts
└── src/
    ├── app.ts
    ├── index.ts
    ├── config/
    ├── middleware/
    └── utils/
```
