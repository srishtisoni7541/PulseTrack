
import crypto from "crypto";
import User from "../models/user.model.js";
import ApiError from "../utils/apiError.js";
import EnrollmentToken from "../models/enrollmentToken.model.js";
const generateEnrollmentToken = async (
  organizationId,
  employeeId,
  adminId
) => {
  // Verify employee belongs to this organization
  const employee = await User.findOne({
    _id: employeeId,
    organization: organizationId,
    role: "employee",
    isActive: true,
  });

  if (!employee) {
    throw new ApiError(404, "Active employee not found");
  }

  // Revoke previous unused enrollment tokens
  await EnrollmentToken.updateMany(
    {
      organization: organizationId,
      employee: employeeId,
      usedAt: null,
      revokedAt: null,
    },
    {
      $set: { revokedAt: new Date() },
    }
  );

  // Generate a cryptographically secure token
  const rawToken = crypto.randomBytes(32).toString("hex");

  // Store only its SHA-256 hash
  const tokenHash = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");

  // Token validity: 10 minutes
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await EnrollmentToken.create({
    organization: organizationId,
    employee: employeeId,
    tokenHash,
    expiresAt,
    createdBy: adminId,
  });

  // Return raw token only once
  return {
    enrollmentToken: rawToken,
    expiresAt,
    employee: {
      id: employee._id,
      name: employee.name,
      email: employee.email,
    },
  };
};

export { generateEnrollmentToken };
