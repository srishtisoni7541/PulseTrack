
import jwt from "jsonwebtoken";
import asyncHandler from "../utils/ayncHandler.js";
import ApiError from "../utils/apiError.js";
import User from "../models/user.model.js";
import Organization from "../models/organization.model.js";


const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Check authorization header
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication token is required");
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    throw new ApiError(401, "Invalid authentication token");
  }

  // Verify JWT
  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET,
      { algorithms: ["HS256"] }
    );
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }

  // Fetch user with tokenVersion
  const user = await User.findById(decoded.sub)
    .select("+tokenVersion");

  if (!user || !user.isActive) {
    throw new ApiError(401, "User account is unavailable");
  }

  // Check token version
  if (user.tokenVersion !== decoded.tokenVersion) {
    throw new ApiError(401, "Session expired. Please login again");
  }

  // Verify organization membership
  if (user.organization.toString() !== decoded.organizationId) {
    throw new ApiError(401, "Invalid organization session");
  }

  // Check organization status
  const organization = await Organization.findById(
    user.organization
  );

  if (!organization || organization.status !== "active") {
    throw new ApiError(403, "Organization is inactive");
  }

  // Attach authenticated data to request
  req.user = user;
  req.organization = organization;

  next();
});

export default authenticate;
