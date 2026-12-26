/**
 * The locale registry.
 *
 * The compiler checks each translation and derives LocaleTag from its key.
 */

import type { Messages } from "./types"
import { ja } from "./locales/ja"
import { en } from "./locales/en"
import { zhHans } from "./locales/zh-Hans"
import { zhHant } from "./locales/zh-Hant"
import { ko } from "./locales/ko"
import { de } from "./locales/de"
import { es } from "./locales/es"
import { fr } from "./locales/fr"
import { ptBR } from "./locales/pt-BR"

export const locales = {
  en,
  ja,
  "zh-Hans": zhHans,
  "zh-Hant": zhHant,
  ko,
  de,
  es,
  fr,
  "pt-BR": ptBR,
} satisfies Record<string, Messages>

/** A valid locale tag, derived from the keys of `locales`. */
export type LocaleTag = keyof typeof locales

/** Every supported locale tag, as an array. */
export const supportedLocales = Object.keys(locales) as LocaleTag[]

/** Type guard: is this string one of our locale tags? */
export function isLocaleTag(value: string): value is LocaleTag {
  return Object.hasOwn(locales, value)
}

/** Prefer an explicit Chinese script over the host region. */
export function resolveLocale(displayLanguage: string | undefined, fallback: LocaleTag): LocaleTag {
  if (!displayLanguage) {
    return fallback
  }
  try {
    const { language, script, region } = new Intl.Locale(
      displayLanguage.trim().replaceAll("_", "-"),
    )
    if (language === "zh") {
      if (script === "Hant") return "zh-Hant"
      if (script === "Hans") return "zh-Hans"
      return region === "TW" || region === "HK" || region === "MO" ? "zh-Hant" : "zh-Hans"
    }
    if (language === "pt") return "pt-BR"
    return isLocaleTag(language) ? language : fallback
  } catch {
    return fallback
  }
}

/** Get the message set for a locale tag. */
export function getMessages(tag: LocaleTag): Messages {
  return locales[tag]
}
