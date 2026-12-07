
import { Router } from "express";
import { enrollExtensionSchema } from "../validators/extension.validator.js";
import { enrollExtensionController } from "../controllers/extension.controller.js";



const router = Router();

// Validate extension enrollment request
const validateEnrollment = (req, res, next) => {
  const result = enrollExtensionSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.body = result.data;
  next();
};

// Extension enrollment endpoint
router.post(
  "/enroll",
  validateEnrollment,
  enrollExtensionController
);

export default router;
