import { Router } from "express";
import { createStudentController } from "../controllers/studentController.js";
import {
  validateStudentIdParam,
  validateStudentPayload,
} from "../middleware/validateStudent.js";

export function createStudentRouter(dbPool) {
  const router = Router();
  const controller = createStudentController(dbPool);

  router.post("/", validateStudentPayload, controller.registerStudent);
  router.get("/", controller.getAllStudents);
  router.get("/:id", validateStudentIdParam, controller.getStudentById);
  router.put("/:id", validateStudentIdParam, validateStudentPayload, controller.updateStudent);
  router.delete("/:id", validateStudentIdParam, controller.deleteStudent);

  return router;
}
