
import { z } from "zod";

export const enrollExtensionSchema = z
  .object({
    enrollmentToken: z
      .string()
      .regex(/^[a-f0-9]{64}$/i, "Invalid enrollment token"),

    installationId: z
      .string()
      .uuid("Invalid installation ID"),

    browser: z.enum(["chrome", "edge"]),

    browserVersion: z
      .string()
      .trim()
      .max(50)
      .optional(),

    extensionVersion: z
      .string()
      .trim()
      .min(1)
      .max(30),
  })
  .strict();
