import type { LocaleTag } from "./catalog"

const formatters = new Map<LocaleTag, Intl.NumberFormat>()

/** Use a compact localized unit below a minute and the same clock display above it. */
export function formatRemaining(totalSeconds: number, locale: LocaleTag): string {
  if (totalSeconds >= 60) {
    return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`
  }
  let formatter = formatters.get(locale)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: "unit",
      unit: "second",
      unitDisplay: "narrow",
    })
    formatters.set(locale, formatter)
  }
  return formatter.format(totalSeconds)
}
