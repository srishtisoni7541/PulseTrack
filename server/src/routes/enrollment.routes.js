
import { Router } from "express";
import authorize from "../middlewares/authorize.middleware.js";
import authenticate from "../middlewares/auth.middleware.js";
import { generateEnrollmentTokenController } from "../controllers/enrollment.controller.js";



const router = Router();

// Admin authentication and authorization
router.use(authenticate);
router.use(authorize("admin"));

// Generate enrollment token for an employee
router.post(
  "/employees/:employeeId/token",
  generateEnrollmentTokenController
);

export default router;
