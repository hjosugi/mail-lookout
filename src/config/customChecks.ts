import { z } from "zod"

// Keep the list small enough to leave room for the other roaming settings.
export const MAX_CUSTOM_CHECKS = 20
export const MAX_CUSTOM_CHECK_LENGTH = 120

export const customChecksSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1)
      .max(MAX_CUSTOM_CHECK_LENGTH)
      .regex(/^[^\r\n]+$/),
  )
  .max(MAX_CUSTOM_CHECKS)
  .transform(items => [...new Set(items)])

/** Only the settings editor treats a newline as an item separator. */
export function parseCustomChecks(text: string): string[] | null {
  const lines = text
    .split(/\r\n?|\n/)
    .map(line => line.trim())
    .filter(Boolean)
  const result = customChecksSchema.safeParse(lines)
  return result.success ? result.data : null
}
