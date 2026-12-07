
import { z } from "zod";

// Create Employee Validation
export const createEmployeeSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100),

  email: z.string()
    .trim()
    .email("Invalid email address")
    .toLowerCase(),

  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must not exceed 72 characters"),

  employeeCode: z.string()
    .trim()
    .min(2)
    .max(30)
    .optional(),

  department: z.string()
    .trim()
    .max(100)
    .optional(),

  jobTitle: z.string()
    .trim()
    .max(100)
    .optional(),
}).strict();


// Update Employee Validation
export const updateEmployeeSchema = z.object({
  name: z.string()
    .trim()
    .min(2)
    .max(100)
    .optional(),

  email: z.string()
    .trim()
    .email("Invalid email address")
    .toLowerCase()
    .optional(),

  employeeCode: z.string()
    .trim()
    .min(2)
    .max(30)
    .nullable()
    .optional(),

  department: z.string()
    .trim()
    .max(100)
    .nullable()
    .optional(),

  jobTitle: z.string()
    .trim()
    .max(100)
    .nullable()
    .optional(),
})
.strict()
.refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);


// Employee Status Validation
export const updateEmployeeStatusSchema = z.object({
  isActive: z.boolean({
    error: "isActive must be a boolean",
  }),
}).strict();
