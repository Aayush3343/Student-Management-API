import dotenv from "dotenv";
import pool, { verifyDatabaseConnection } from "./src/config/db.js";
import { createApp } from "./src/app.js";

dotenv.config();

const PORT = Number(process.env.PORT || 5000);
const app = createApp(pool);

async function startServer() {
  try {
    await verifyDatabaseConnection(pool);
    console.log("MySQL database connection verified.");

    const server = app.listen(PORT, () => {
      console.log(`Student Management API running at http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      console.log("Shutting down server...");
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    const detail =
      error?.message ||
      error?.code ||
      (Array.isArray(error?.errors)
        ? error.errors.map((e) => e.message || e.code).filter(Boolean).join("; ")
        : "") ||
      String(error);
    console.error("Failed to connect to MySQL database:", detail);
    console.error("Check your .env credentials and ensure MySQL is running on port 3306.");
    process.exit(1);
  }
}

startServer();
