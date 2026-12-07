
import crypto from "crypto";
import mongoose from "mongoose";
import EnrollmentToken from "../models/enrollmentToken.model.js";
import ApiError from "../utils/apiError.js";
import User from "../models/user.model.js";
import Organization from "../models/organization.model.js";
import BrowserInstallation from "../models/browserInstallation.model.js";


const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const enrollExtension = async (data) => {
  const {
    enrollmentToken,
    installationId,
    browser,
    browserVersion,
    extensionVersion,
  } = data;

  // Generate installation-specific secret
  const installationSecret = crypto.randomBytes(32).toString("hex");

  const credentialHash = hashToken(installationSecret);
  const tokenHash = hashToken(enrollmentToken);

  const session = await mongoose.startSession();

  let result;

  try {
    await session.withTransaction(async () => {
      // Atomically verify and consume enrollment token
      const tokenRecord = await EnrollmentToken.findOneAndUpdate(
        {
          tokenHash,
          expiresAt: { $gt: new Date() },
          usedAt: null,
          revokedAt: null,
        },
        {
          $set: {
            usedAt: new Date(),
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!tokenRecord) {
        throw new ApiError(
          401,
          "Invalid, expired or already used enrollment token"
        );
      }

      // Verify employee
      const employee = await User.findOne({
        _id: tokenRecord.employee,
        organization: tokenRecord.organization,
        role: "employee",
        isActive: true,
      }).session(session);

      if (!employee) {
        throw new ApiError(403, "Employee is unavailable");
      }

      // Verify organization
      const organization = await Organization.findOne({
        _id: tokenRecord.organization,
        status: "active",
        "settings.browserActivityEnabled": true,
      }).session(session);

      if (!organization) {
        throw new ApiError(
          403,
          "Organization browser activity is disabled"
        );
      }

      // Prevent duplicate installation IDs
      const existingInstallation = await BrowserInstallation.findOne({
        installationId,
      }).session(session);

      if (existingInstallation) {
        throw new ApiError(
          409,
          "Browser installation is already registered"
        );
      }

      const now = new Date();

      // Create browser installation
      const [installation] = await BrowserInstallation.create(
        [
          {
            organization: tokenRecord.organization,
            employee: tokenRecord.employee,
            installationId,
            browser,
            browserVersion: browserVersion || null,
            extensionVersion,
            credentialHash,
            status: "active",
            enrolledAt: now,
            lastSeenAt: now,
          },
        ],
        { session }
      );

      result = {
        installation: {
          id: installation._id,
          installationId: installation.installationId,
          browser: installation.browser,
          extensionVersion: installation.extensionVersion,
          status: installation.status,
          enrolledAt: installation.enrolledAt,
        },
        employee: {
          id: employee._id,
          name: employee.name,
        },
        organization: {
          id: organization._id,
          name: organization.name,
        },
        installationSecret,
      };
    });

    return result;
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(
        409,
        "Browser installation ID already exists"
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }
};
