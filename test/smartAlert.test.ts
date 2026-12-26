import { describe, expect, it } from "vitest"

import { defaultConfig } from "@/config/defaults"
import { buildReviewModel } from "@/domain/review"
import type { MessageSnapshot } from "@/domain/types"
import { locales } from "@/i18n/catalog"
import {
  REVIEW_PANE_COMMAND_ID,
  buildSmartAlertMessage,
  consumeConfirmation,
  needsSmartAlertConfirmation,
  rememberConfirmation,
  sendModeOverrideFor,
  smartAlertCancelOptions,
  snapshotFingerprint,
} from "@/office/smartAlert"
import type { StorageLike } from "@/office/smartAlert"

class MemoryStorage implements StorageLike {
  readonly values = new Map<string, string>()

  getItem(key: string): string | null {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value)
  }

  removeItem(key: string): void {
    this.values.delete(key)
  }
}

class ThrowingStorage implements StorageLike {
  getItem(): string | null {
    throw new Error("storage unavailable")
  }

  setItem(): void {
    throw new Error("storage unavailable")
  }

  removeItem(): void {
    throw new Error("storage unavailable")
  }
}

function snapshot(overrides: Partial<MessageSnapshot> = {}): MessageSnapshot {
  return {
    subject: "",
    body: "Please review the attached report before sending.",
    senderEmail: "me@example.com",
    recipients: [
      { field: "to", displayName: "Ann", emailAddress: "ann@other.com" },
      { field: "cc", displayName: "Ben", emailAddress: "ben@example.com" },
    ],
    attachments: [{ id: "1", name: "report.pdf", size: 1234, isInline: false }],
    ...overrides,
  }
}

function fingerprintFor(message: MessageSnapshot): string {
  return snapshotFingerprint(message, buildReviewModel(message, defaultConfig))
}

describe("Smart Alerts confirmation", () => {
  it("prompts for custom or subject checks alone and never reuses an old approval", () => {
    const message = snapshot({ subject: "Order", body: "Details", attachments: [] })
    const noChecks = buildReviewModel(message, {
      ...defaultConfig,
      requireBodyConfirmation: false,
      requireRecipientConfirmation: false,
    })
    const custom = { ...noChecks, customChecks: ["Delivery date"] }
    const subject = { ...noChecks, requireSubjectConfirmation: true }
    expect(needsSmartAlertConfirmation(noChecks)).toBe(false)
    expect(needsSmartAlertConfirmation(subject)).toBe(true)
    expect(needsSmartAlertConfirmation(custom)).toBe(true)
    const storage = new MemoryStorage()
    rememberConfirmation(snapshotFingerprint(message, custom), storage, 1000)
    expect(consumeConfirmation(snapshotFingerprint(message, subject), storage, 1001)).toBe(false)
    const edited = { ...custom, customChecks: ["Unit price"] }
    expect(consumeConfirmation(snapshotFingerprint(message, edited), storage, 1001)).toBe(false)
  })

  it("stores a same-message confirmation for one later send attempt", () => {
    const storage = new MemoryStorage()
    const fingerprint = fingerprintFor(snapshot())

    expect(consumeConfirmation(fingerprint, storage, 1000)).toBe(false)
    rememberConfirmation(fingerprint, storage, 1000)
    expect(consumeConfirmation(fingerprint, storage, 1001)).toBe(true)
    expect(consumeConfirmation(fingerprint, storage, 1002)).toBe(false)
  })

  it("does not consume confirmation after the draft changes", () => {
    const storage = new MemoryStorage()
    const first = fingerprintFor(snapshot())
    const changed = fingerprintFor(snapshot({ body: "Changed body" }))

    rememberConfirmation(first, storage, 1000)
    expect(consumeConfirmation(changed, storage, 1001)).toBe(false)
  })

  it("keeps a confirmation valid within the TTL but expires it after", () => {
    const storage = new MemoryStorage()
    const withinTtl = fingerprintFor(snapshot())
    const pastTtl = fingerprintFor(snapshot({ body: "Another body" }))
    const ttl = 2 * 60 * 1000

    rememberConfirmation(withinTtl, storage, 1000)
    expect(consumeConfirmation(withinTtl, storage, 1000 + ttl)).toBe(true)

    rememberConfirmation(pastTtl, storage, 1000)
    expect(consumeConfirmation(pastTtl, storage, 1000 + ttl + 1)).toBe(false)
  })

  it("falls back to memory when storage is unavailable", () => {
    const storage = new ThrowingStorage()
    const fingerprint = fingerprintFor(snapshot())

    rememberConfirmation(fingerprint, storage, 1000)
    expect(consumeConfirmation(fingerprint, storage, 1001)).toBe(true)
  })
})

describe("Smart Alerts message", () => {
  it("stays short: title, prompt, and action only", () => {
    const message = buildSmartAlertMessage(locales.ja, true, false)

    expect(message.length).toBeLessThanOrEqual(500)
    expect(message).toContain(locales.ja.dialog.title)
    expect(message).toContain(locales.ja.smartAlert.prompt)
    expect(message).toContain(locales.ja.smartAlert.action(locales.ja.smartAlert.openReview, false))
    // Detail lives in the review pane, not the built-in dialog.
    expect(message).not.toContain("本文:")
  })

  it("switches to the waiting copy and button while a countdown runs", () => {
    const review = smartAlertCancelOptions("ja", false, false)
    expect(review.cancelLabel).toBe(locales.ja.smartAlert.openReview)
    expect(review.errorMessage).toContain(locales.ja.smartAlert.prompt)
    expect(review.errorMessage).toContain(
      locales.ja.smartAlert.action(locales.ja.smartAlert.openReview, false),
    )

    const waiting = smartAlertCancelOptions("ja", true, false)
    expect(waiting.cancelLabel).toBe(locales.ja.smartAlert.showWaiting)
    expect(waiting.errorMessage).toContain(locales.ja.smartAlert.waiting)
    expect(waiting.errorMessage).toContain(
      locales.ja.smartAlert.action(locales.ja.smartAlert.showWaiting, true),
    )
  })

  it("creates completed options with plaintext and markdown messages", () => {
    const options = smartAlertCancelOptions("en", false, false)

    expect(options.allowEvent).toBe(false)
    expect(options.errorMessage).toContain("Review before sending")
    expect(options.errorMessageMarkdown).toContain("**Review before sending**")
    expect(options.cancelLabel).toBe("Open review")
    expect(options.commandId).toBe(REVIEW_PANE_COMMAND_ID)
  })
})

describe("sendModeOverrideFor", () => {
  // The manifest declares SendMode="SoftBlock". Leaving the override off is
  // what keeps that in force, so the absent case is the load-bearing one.
  it("leaves the manifest's SoftBlock in force by default", () => {
    expect(sendModeOverrideFor(false)).toBeUndefined()
    expect(smartAlertCancelOptions("en", false, false).sendModeOverride).toBeUndefined()
  })

  // Office.js accepts exactly one override value; anything else is ignored
  // by the host, which would silently strip the user's opt-in.
  it("relaxes to promptUser, the only value Office accepts", () => {
    expect(sendModeOverrideFor(true)).toBe("promptUser")
    expect(smartAlertCancelOptions("en", false, true).sendModeOverride).toBe("promptUser")
  })

  it("still blocks the event either way", () => {
    expect(smartAlertCancelOptions("en", false, true).allowEvent).toBe(false)
  })

  it("does not require confirmation when every gate is disabled and there are no warnings", () => {
    const model = buildReviewModel(
      snapshot({ subject: "Hello", body: "Plain body", attachments: [], recipients: [] }),
      {
        ...defaultConfig,
        requireBodyConfirmation: false,
        requireRecipientConfirmation: false,
        requireAttachmentConfirmation: false,
        warnOnEmptySubject: false,
      },
    )

    expect(needsSmartAlertConfirmation(model)).toBe(false)
  })
})

describe("one-use confirmation failure modes", () => {
  it("keeps identical drafts in separate compose sessions independent", () => {
    const storage = new MemoryStorage()
    const first = fingerprintFor(snapshot({ sessionId: "draft-1" }))
    const second = fingerprintFor(snapshot({ sessionId: "draft-2" }))
    rememberConfirmation(first, storage, 1000)
    expect(consumeConfirmation(second, storage, 1001)).toBe(false)
    expect(consumeConfirmation(first, storage, 1001)).toBe(true)
  })

  it("requires a new review for every draft edit, including edits beyond the preview", () => {
    const message = snapshot({ body: "x".repeat(900) })
    const fingerprint = fingerprintFor(message)
    for (const edited of [
      { ...message, body: message.body + "!" },
      { ...message, subject: "New" },
      { ...message, senderEmail: "other@example.test" },
      { ...message, recipients: [...message.recipients].reverse() },
      { ...message, recipients: message.recipients.map(r => ({ ...r, field: "bcc" as const })) },
      { ...message, attachments: message.attachments.map(file => ({ ...file, id: "changed" })) },
    ]) {
      expect(fingerprintFor(edited)).not.toBe(fingerprint)
    }
    for (const change of [{ internalDomains: ["other.com"] }, { sendDelaySeconds: 0 }]) {
      const model = buildReviewModel(message, { ...defaultConfig, ...change })
      expect(snapshotFingerprint(message, model)).not.toBe(fingerprint)
    }
  })

  it("refuses a confirmation it cannot remove from persistent storage", () => {
    const storage = new MemoryStorage()
    rememberConfirmation("draft", storage, 1000)
    storage.removeItem = () => {
      throw new Error("read-only")
    }
    expect(consumeConfirmation("draft", storage, 1001)).toBe(false)
    expect(consumeConfirmation("draft", storage, 1002)).toBe(false)
  })

  it("accepts neither corrupt storage nor an impossible expiry", () => {
    const storage = new MemoryStorage()
    rememberConfirmation("draft", storage, 1000)
    for (const raw of ["invalid", "null", "[]", '{"draft":1e100}', '{"draft":"yes"}']) {
      storage.setItem("mail-lookout:send-confirmations", raw)
      expect(consumeConfirmation("draft", storage, 1001)).toBe(false)
    }
  })

  it("does not reuse confirmations from a different unavailable storage area", () => {
    const first = new ThrowingStorage()
    const second = new ThrowingStorage()
    rememberConfirmation("draft", first, 1000)
    expect(consumeConfirmation("draft", second, 1001)).toBe(false)
    expect(consumeConfirmation("draft", first, 1001)).toBe(true)
  })
})

it("keeps long translations within the Smart Alerts limit in plain text and Markdown", () => {
  const long = { ...locales.en, smartAlert: { ...locales.en.smartAlert, waiting: "x".repeat(600) } }
  for (const markdown of [true, false]) {
    const message = buildSmartAlertMessage(long, markdown, true)
    expect(message).toHaveLength(500)
    expect(message.endsWith("…")).toBe(true)
  }
})
