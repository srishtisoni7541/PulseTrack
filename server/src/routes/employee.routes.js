
import { Router } from "express";



import validate from "../middlewares/validate.middleware.js";

import {
  createEmployeeSchema,
  updateEmployeeSchema,
  updateEmployeeStatusSchema,
} from "../validators/employee.validator.js";
import authenticate from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import { createEmployeeController, getEmployeeByIdController, getEmployeesController, updateEmployeeController, updateEmployeeStatusController } from "../controllers/employee.controller.js";

const router = Router();

// All employee routes require authentication and admin role
router.use(authenticate);
router.use(authorize("admin"));

// Create employee
router.post(
  "/create-employee",
  validate(createEmployeeSchema),
  createEmployeeController
);

// Get all employees
router.get(
  "/get-all-employees",
  getEmployeesController
);

// Get employee by ID
router.get(
  "/:id",
  getEmployeeByIdController
);

// Update employee details
router.patch(
  "/:id",
  validate(updateEmployeeSchema),
  updateEmployeeController
);

// Activate / Deactivate employee
router.patch(
  "/:id/status",
  validate(updateEmployeeStatusSchema),
  updateEmployeeStatusController
);

export default router;
