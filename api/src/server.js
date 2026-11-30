import { getEnv } from "./config/env.js";
import { prisma } from "./lib/prisma.js";
import app from "./app.js";

const port = Number(getEnv("PORT", "3000"));
getEnv("DATABASE_URL");
getEnv("JWT_SECRET");
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT deve ser um número entre 1 e 65535.");
}

const server = app.listen(port, () => {
  console.log(`CorteClick API em http://localhost:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  });
}
