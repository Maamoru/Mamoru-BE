import app from "./app.js";
import { connectMqtt, disconnectMqtt, prisma } from "./config/index.js";

const host = process.env.HOST ?? "0.0.0.0";
const port = Number(process.env.PORT ?? 4001);

connectMqtt();

const server = app.listen(port, host, () => {
  console.log(`[mamoru-be] listening on http://${host}:${port}`);
});

async function shutdown() {
  server.close();
  await disconnectMqtt();
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
