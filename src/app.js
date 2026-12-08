import express from "express";
import cors from "cors";
import defaultPool from "./config/db.js";
import { createStudentRouter } from "./routes/studentRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

/**
 * Builds the Express application with an injectable MySQL pool for clean testing.
 */
export function createApp(dbPool = defaultPool) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      service: "Student Management REST API",
      endpoints: {
        health: "GET /api/health",
        register: "POST /api/students",
        list: "GET /api/students",
        getById: "GET /api/students/:id",
        update: "PUT /api/students/:id",
        delete: "DELETE /api/students/:id",
      },
    });
  });

  app.get("/api/health", async (_req, res, next) => {
    try {
      await dbPool.query("SELECT 1 AS ok");
      return res.status(200).json({
        success: true,
        status: "healthy",
        database: "connected",
      });
    } catch (error) {
      return next(error);
    }
  });

  app.use("/api/students", createStudentRouter(dbPool));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
