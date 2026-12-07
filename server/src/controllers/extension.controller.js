import { enrollExtension } from "../services/extension.service.js";
import asyncHandler from "../utils/ayncHandler.js";



export const enrollExtensionController = asyncHandler(
  async (req, res) => {
    const result = await enrollExtension(req.body);

    // Secret is returned only once during enrollment.
    res.status(201).json({
      success: true,
      message: "Browser extension enrolled successfully",
      data: result,
    });
  }
);
