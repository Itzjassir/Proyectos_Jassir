import { app } from "./app.js";
import { env } from "./config/env.js";
import { db } from "./db/database.js";
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { attachRealtime } from "./realtime.js";

const server = createServer(app);
attachRealtime(server);
server.listen(env.port, "0.0.0.0", () => {
  console.log(`♟ Ajedrez Studio API activa en http://localhost:${env.port}`);
  for (const addresses of Object.values(networkInterfaces())) for (const address of addresses || []) {
    if (address.family === "IPv4" && !address.internal) console.log(`♟ Acceso LAN: http://${address.address}:5173`);
  }
});

function shutdown(signal: string) {
  console.log(`\n${signal}: cerrando servidor...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
