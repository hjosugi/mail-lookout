import { describe, expect, it } from "vitest"

import { defaultConfig } from "@/config/defaults"
import { applySettings, normalizeSettings, settingsFromConfig } from "@/config/settings"
import {
  MAX_CUSTOM_CHECK_LENGTH,
  MAX_CUSTOM_CHECKS,
  parseCustomChecks,
} from "@/config/customChecks"

describe("applySettings", () => {
  it("returns the defaults when there are no overrides", () => {
    expect(applySettings({})).toEqual(defaultConfig)
  })

  it("overlays valid overrides, lowercasing and de-duping domains", () => {
    const config = applySettings({
      internalDomains: ["A.com", " b.com ", "a.com", ""],
      sendDelaySeconds: 90,
    })
    expect(config.internalDomains).toEqual(["a.com", "b.com"])
    expect(config.sendDelaySeconds).toBe(90)
  })

  it("falls back to defaults for invalid values", () => {
    const config = applySettings({
      internalDomains: [],
      sendDelaySeconds: -5,
    })
    expect(config.internalDomains).toEqual(defaultConfig.internalDomains)
    expect(config.sendDelaySeconds).toBe(defaultConfig.sendDelaySeconds)
  })

  it("ignores values of the wrong type", () => {
    const config = applySettings({
      internalDomains: "example.org",
      sendDelaySeconds: "120",
    })
    expect(config).toEqual(defaultConfig)
  })
})

const defaults = settingsFromConfig(defaultConfig)

describe("custom checks", () => {
  it("preserves order and punctuation, skipping blank lines and duplicate text", () => {
    expect(
      parseCustomChecks("  Delivery date  \r\n数量、価格\r\n \nDelivery date\nRef, PO; #"),
    ).toEqual(["Delivery date", "数量、価格", "Ref, PO; #"])
    expect(parseCustomChecks(" \n ")).toEqual([])
  })

  it("rejects overlong lists and labels without truncating them", () => {
    const long = "あ".repeat(MAX_CUSTOM_CHECK_LENGTH)
    const lines = Array.from({ length: MAX_CUSTOM_CHECKS }, (_, index) => String(index))
    expect(parseCustomChecks(lines.join("\n"))).toEqual(lines)
    expect(parseCustomChecks([...lines, "extra"].join("\n"))).toBeNull()
    expect(parseCustomChecks(long)).toEqual([long])
    expect(parseCustomChecks(long + "x")).toBeNull()
    expect(() => normalizeSettings({ ...defaults, customChecks: [long + "x"] })).toThrow()
  })

  it("handles pre-upgrade settings and malformed entries without losing other options", () => {
    expect(defaults.customChecks).toEqual([])
    expect(defaults.requireSubjectConfirmation).toBe(false)
    for (const value of [undefined, 123, "Price", [" "], ["a\nb"], [7]]) {
      const config = applySettings({ customChecks: value, requireSubjectConfirmation: true })
      expect(config.customChecks).toEqual([])
      expect(config.requireSubjectConfirmation).toBe(true)
    }
  })
})

describe("normalizeSettings", () => {
  it("trims, lowercases, de-dupes, and floors the delay", () => {
    expect(
      normalizeSettings({
        ...defaults,
        internalDomains: [" X.com", "x.com"],
        sendDelaySeconds: 90.7,
      }),
    ).toEqual({ ...defaults, internalDomains: ["x.com"], sendDelaySeconds: 90 })
  })

  it("throws when there are no internal domains", () => {
    expect(() =>
      normalizeSettings({ ...defaults, internalDomains: [], sendDelaySeconds: 60 }),
    ).toThrow()
  })

  it("carries the booleans through unchanged", () => {
    const settings = normalizeSettings({
      internalDomains: ["x.com"],
      sendDelaySeconds: 0,
      requireRecipientConfirmation: false,
      requireAttachmentConfirmation: false,
      requireSubjectConfirmation: true,
      requireBodyConfirmation: false,
      customChecks: [" Verify quantity ", "Verify quantity"],
      allowSendAnyway: true,
    })
    expect(settings.requireSubjectConfirmation).toBe(true)
    expect(settings.customChecks).toEqual(["Verify quantity"])
    expect(settings.requireRecipientConfirmation).toBe(false)
    expect(settings.requireAttachmentConfirmation).toBe(false)
    expect(settings.requireBodyConfirmation).toBe(false)
    expect(settings.allowSendAnyway).toBe(true)
  })
})

describe("the boolean settings", () => {
  it("overlays them when they are booleans", () => {
    const config = applySettings({
      requireRecipientConfirmation: false,
      requireAttachmentConfirmation: false,
      requireBodyConfirmation: false,
      allowSendAnyway: true,
    })
    expect(config.requireRecipientConfirmation).toBe(false)
    expect(config.requireAttachmentConfirmation).toBe(false)
    expect(config.requireBodyConfirmation).toBe(false)
    expect(config.allowSendAnyway).toBe(true)
  })

  // Storage is untrusted, and "send anyway" is the one setting where a
  // wrong answer weakens the add-in rather than annoying the user.
  it("falls back to the strict default for non-boolean values", () => {
    const config = applySettings({
      allowSendAnyway: "true",
      requireBodyConfirmation: 1,
    })
    expect(config.allowSendAnyway).toBe(false)
    expect(config.requireBodyConfirmation).toBe(true)
  })

  it("ships with send-anyway off", () => {
    expect(defaultConfig.allowSendAnyway).toBe(false)
  })
})

it("ignores unsafe delays without losing the user's mandatory checks", () => {
  const settings = applySettings({
    sendDelaySeconds: Number.MAX_VALUE,
    customChecks: ["Check price"],
  })
  expect(settings.sendDelaySeconds).toBe(defaultConfig.sendDelaySeconds)
  expect(settings.customChecks).toEqual(["Check price"])
})
