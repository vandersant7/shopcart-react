import { createApp } from "./app.js";
import { checkDatabase, createPrismaClient } from "./db.js";
import { loadEnv } from "./env.js";

const env = loadEnv();
const prisma = createPrismaClient(env.DATABASE_URL);
const app = createApp({
  env,
  prisma,
  checkDatabase: () => checkDatabase(prisma),
});

const server = app.listen(env.PORT, () => {
  console.log(`ShopCart API ouvindo na porta ${env.PORT}`);
});

async function shutdown(): Promise<void> {
  server.close();
  await prisma.$disconnect();
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
