import { z } from "zod";

export const verifySchema = z.object({
  code: z.string()
    .trim()
    .regex(/^[0-9]{6}$/, "code must be exactly 6 digits")
})   