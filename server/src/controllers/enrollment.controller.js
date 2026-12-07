import { generateEnrollmentToken } from "../services/enrollment.service.js";
import asyncHandler from "../utils/ayncHandler.js";


// POST: Generate employee enrollment token
export const generateEnrollmentTokenController = asyncHandler(
  async (req, res) => {
    const result = await generateEnrollmentToken(
      req.user.organization,
      req.params.employeeId,
      req.user._id
    );

    res.status(201).json({
      success: true,
      message: "Enrollment token generated successfully",
      data: result,
    });
  }
);
