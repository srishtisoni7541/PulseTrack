import Organization from "../models/organization.model.js";
import ApiError from "../utils/apiError.js";


// Get organization details
export const getOrganization = async (organizationId) => {
  const organization = await Organization.findById(organizationId)
    .select("-__v")
    .lean();

  if (!organization) {
    throw new ApiError(404, "Organization not found");
  }

  return organization;
};

// Update organization profile
export const updateOrganization = async (organizationId, data) => {
  const organization = await Organization.findByIdAndUpdate(
    organizationId,
    {
      $set: {
        name: data.name,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  ).lean();

  if (!organization) {
    throw new ApiError(404, "Organization not found");
  }

  return organization;
};

// Update organization settings
export const updateOrganizationSettings = async (
  organizationId,
  data
) => {
  const allowedSettings = [
    "timezone",
    "browserActivityEnabled",
    "collectTabTitles",
    "retentionDays",
  ];

  const settingsUpdate = {};

  for (const field of allowedSettings) {
    if (data[field] !== undefined) {
      settingsUpdate[`settings.${field}`] = data[field];
    }
  }

  if (Object.keys(settingsUpdate).length === 0) {
    throw new ApiError(400, "No valid settings provided");
  }

  const organization = await Organization.findByIdAndUpdate(
    organizationId,
    {
      $set: settingsUpdate,
    },
    {
      new: true,
      runValidators: true,
    }
  ).lean();

  if (!organization) {
    throw new ApiError(404, "Organization not found");
  }

  return organization;
};
