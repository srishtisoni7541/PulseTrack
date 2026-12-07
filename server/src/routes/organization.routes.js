
import { Router } from "express";
import authenticate from "../middlewares/auth.middleware.js";
import { getOrganizationController, updateOrganizationController, updateOrganizationSettingsController } from "../controllers/organization.controller.js";
import validate from "../middlewares/validate.middleware.js";
import { updateOrganizationSchema, updateOrganizationSettingsSchema } from "../validators/organization.validator.js";
import authorize from "../middlewares/authorize.middleware.js";



const router = Router();

// All organization routes require admin authentication
router.use(authenticate);
router.use(authorize("admin"));

// GET organization details
router.get(
  "/",
  getOrganizationController
);

// UPDATE organization profile
router.patch(
  "/",
  validate(updateOrganizationSchema),
  updateOrganizationController
);

// UPDATE organization settings
router.patch(
  "/settings",
  validate(updateOrganizationSettingsSchema),
  updateOrganizationSettingsController
);

export default router;
