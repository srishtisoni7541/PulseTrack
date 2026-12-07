
import { z } from "zod";

// Update organization profile
export const updateOrganizationSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Organization name is required")
    .max(120)
}).strict();

// Update organization settings
export const updateOrganizationSettingsSchema = z.object({
  timezone: z.string()
    .trim()
    .min(1)
    .max(100)
    .optional(),

  browserActivityEnabled: z.boolean().optional(),

  collectTabTitles: z.boolean().optional(),

  retentionDays: z.number()
    .int()
    .min(1)
    .max(3650)
    .optional()
})
.strict()
.refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one setting is required" }
);
