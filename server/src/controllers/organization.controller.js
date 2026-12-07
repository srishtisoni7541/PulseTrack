import { getOrganization, updateOrganization, updateOrganizationSettings } from "../services/organization.service.js";
import asyncHandler from "../utils/ayncHandler.js";


// GET: Organization details
export const getOrganizationController = asyncHandler(
  async (req, res) => {
    const organization = await getOrganization(
      req.user.organization
    );

    res.status(200).json({
      success: true,
      message: "Organization fetched successfully",
      data: organization,
    });
  }
);

// PATCH: Update organization profile
export const updateOrganizationController = asyncHandler(
  async (req, res) => {
    const organization = await updateOrganization(
      req.user.organization,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Organization updated successfully",
      data: organization,
    });
  }
);

// PATCH: Update organization settings
export const updateOrganizationSettingsController = asyncHandler(
  async (req, res) => {
    const organization = await updateOrganizationSettings(
      req.user.organization,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Organization settings updated successfully",
      data: organization.settings,
    });
  }
);
