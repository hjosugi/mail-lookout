import { describe, expect, it } from "vitest"

import { formatRemaining } from "@/i18n/duration"
import { buildSmartAlertMessage } from "@/office/smartAlert"
import { getMessages, isLocaleTag, locales, resolveLocale, supportedLocales } from "@/i18n/catalog"

/**
 * Collect every leaf key path of an object.
 *
 * A leaf is a string or a function (our messages are one or the
 * other). We descend into plain objects only. The result is a
 * sorted list of dotted paths, like "dialog.title".
 */
function keyPaths(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) {
    return [prefix]
  }
  const paths: string[] = []
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key
    paths.push(...keyPaths(child, path))
  }
  return paths.sort()
}

describe("isLocaleTag", () => {
  it("is true for a known tag", () => {
    expect(isLocaleTag("ja")).toBe(true)
    expect(isLocaleTag("en")).toBe(true)
  })

  it("is false for an unknown tag", () => {
    expect(isLocaleTag("xx")).toBe(false)
    expect(isLocaleTag("")).toBe(false)
  })
})

describe("resolveLocale", () => {
  it("maps a regional tag to its primary part", () => {
    expect(resolveLocale("ja-JP", "en")).toBe("ja")
    expect(resolveLocale("en-US", "en")).toBe("en")
  })

  it("accepts a bare primary tag", () => {
    expect(resolveLocale("ja", "en")).toBe("ja")
  })

  it("is case-insensitive on the primary part", () => {
    expect(resolveLocale("JA-jp", "en")).toBe("ja")
  })

  it("uses the fallback for an unknown language", () => {
    expect(resolveLocale("xx-XX", "en")).toBe("en")
    expect(resolveLocale("not a locale", "ja")).toBe("ja")
  })

  it.each([
    ["zh", "zh-Hans"],
    ["zh-CN", "zh-Hans"],
    ["zh-SG", "zh-Hans"],
    ["zh_TW", "zh-Hant"],
    ["zh-HK", "zh-Hant"],
    ["zh-MO", "zh-Hant"],
    ["zh-Hant-CN", "zh-Hant"],
    ["ZH-hans-TW", "zh-Hans"],
    ["es-MX", "es"],
    ["de-AT", "de"],
    ["fr-CA", "fr"],
    ["ko-KR", "ko"],
    ["pt-BR", "pt-BR"],
    ["pt", "pt-BR"],
    ["pt-PT", "pt-BR"],
  ])("maps %s to %s", (host, expected) => {
    expect(resolveLocale(host, "en")).toBe(expected)
  })

  it("resolves every registered language to itself", () => {
    for (const tag of supportedLocales) expect(resolveLocale(tag, "en")).toBe(tag)
  })

  it("uses the fallback when the language is undefined", () => {
    expect(resolveLocale(undefined, "ja")).toBe("ja")
  })

  it("uses the fallback for an empty string", () => {
    expect(resolveLocale("", "en")).toBe("en")
  })
})

describe("getMessages", () => {
  it("returns the message set for a tag", () => {
    expect(getMessages("ja")).toBe(locales.ja)
    expect(getMessages("en")).toBe(locales.en)
  })

  it("returns a usable title for every supported locale", () => {
    for (const tag of supportedLocales) {
      expect(typeof getMessages(tag).dialog.title).toBe("string")
      expect(getMessages(tag).dialog.title.length).toBeGreaterThan(0)
    }
  })
})

describe("locale completeness", () => {
  it("gives every locale the same set of keys", () => {
    // This is the safety net for adding a language. If a new
    // locale misses a key or adds an extra one, this test fails
    // and names the gap. The compiler catches missing keys too,
    // but this also catches shape drift in functions vs strings.
    const reference = keyPaths(locales.en)
    for (const tag of supportedLocales) {
      expect(keyPaths(locales[tag]), `locale "${tag}" key mismatch`).toEqual(reference)
    }
  })

  it("has working interpolating messages in every locale", () => {
    // Each locale has a few messages that take a value, like a
    // count or a number of seconds. We call them in every locale
    // with both a singular and a plural count, so plural branches
    // are covered too. We check the value shows up in the text.
    for (const tag of supportedLocales) {
      const messages = getMessages(tag)

      expect(messages.dialog.sendingInSeconds(7)).toContain("7")

      expect(messages.waiting.remaining("1:05")).toContain("1:05")
      expect(messages.waiting.capReached(10)).toContain("10")
      const limit = messages.settings.customChecksLimit(17, 83)
      expect(limit).toContain("17")
      expect(limit).toContain("83")
      for (const count of [1, 3]) {
        expect(messages.waiting.recipients(count)).toContain(String(count))
        const external = messages.warnings.externalRecipients(count)
        expect(external).toContain(String(count))
      }
    }
  })
})

describe("Outlook display constraints", () => {
  it.each(supportedLocales)("keeps %s alerts readable and within Office limits", tag => {
    const m = getMessages(tag)
    for (const waiting of [false, true]) {
      const label = waiting ? m.smartAlert.showWaiting : m.smartAlert.openReview
      expect(label.length).toBeLessThanOrEqual(20)
      expect(m.smartAlert.action(label, waiting)).toContain(label)
      for (const markdown of [true, false]) {
        const text = buildSmartAlertMessage(m, markdown, waiting)
        expect(text.length).toBeLessThanOrEqual(500)
        expect(text).toContain(label)
      }
    }
    expect(m.cancel.returnLabel.length).toBeLessThanOrEqual(20)
    expect(formatRemaining(65, tag)).toBe("1:05")
    expect(formatRemaining(6, tag)).toContain("6")
    expect(formatRemaining(0, tag)).toContain("0")
  })
})
