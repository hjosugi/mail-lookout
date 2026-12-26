import { describe, expect, it } from "vitest"

import { defaultConfig } from "@/config/defaults"
import type { Config } from "@/config/types"
import { buildReviewModel, canSend, initialReviewState, withIndex } from "@/domain/review"
import type { ReviewModel } from "@/domain/review"
import type { Attachment, FieldRecipient, MessageSnapshot } from "@/domain/types"

function config(overrides: Partial<Config>): Config {
  return { ...defaultConfig, ...overrides }
}

function snapshot(overrides: Partial<MessageSnapshot>): MessageSnapshot {
  return {
    subject: "Subject",
    body: "Body",
    recipients: [],
    attachments: [],
    senderEmail: "me@example.com",
    ...overrides,
  }
}

const internal: FieldRecipient = {
  field: "to",
  displayName: "In",
  emailAddress: "in@avishaikofun.com",
}
const externalA: FieldRecipient = {
  field: "to",
  displayName: "Ext A",
  emailAddress: "a@other.com",
}
const externalB: FieldRecipient = {
  field: "cc",
  displayName: "Ext B",
  emailAddress: "b@other.com",
}
const realFile: Attachment = { id: "1", name: "report.pdf", size: 1000, isInline: false }
const inlineImage: Attachment = { id: "2", name: "logo.png", size: 50, isInline: true }

describe("buildReviewModel", () => {
  it("marks external recipients and lists unique external emails", () => {
    const model = buildReviewModel(
      snapshot({ recipients: [internal, externalA, externalB] }),
      defaultConfig,
    )
    expect(model.recipients.find(r => r.emailAddress === "in@avishaikofun.com")?.isExternal).toBe(
      false,
    )
    expect(model.externalEmails).toEqual(["a@other.com", "b@other.com"])
  })

  it("deduplicates the same external email across fields", () => {
    const dupTo: FieldRecipient = { field: "to", displayName: "D", emailAddress: "dup@other.com" }
    const dupCc: FieldRecipient = { field: "cc", displayName: "D", emailAddress: "dup@other.com" }
    const model = buildReviewModel(snapshot({ recipients: [dupTo, dupCc] }), defaultConfig)
    expect(model.externalEmails).toEqual(["dup@other.com"])
  })

  it("drops inline images from the attachment list", () => {
    const model = buildReviewModel(
      snapshot({ attachments: [realFile, inlineImage] }),
      defaultConfig,
    )
    expect(model.attachments).toEqual([{ name: "report.pdf", sizeBytes: 1000 }])
  })

  it("raises an empty-subject warning when enabled and the subject is blank", () => {
    const model = buildReviewModel(snapshot({ subject: "  " }), defaultConfig)
    expect(model.warnings.some(w => w.kind === "emptySubject")).toBe(true)
    expect(model.requireSubjectConfirmation).toBe(true)
  })

  it("does not raise an empty-subject warning when disabled", () => {
    const model = buildReviewModel(
      snapshot({ subject: "  " }),
      config({ warnOnEmptySubject: false }),
    )
    expect(model.warnings.some(w => w.kind === "emptySubject")).toBe(false)
    expect(model.requireSubjectConfirmation).toBe(false)
  })

  it("raises a forgotten-attachment warning", () => {
    const model = buildReviewModel(
      snapshot({ body: "see attached", attachments: [] }),
      defaultConfig,
    )
    expect(model.warnings.some(w => w.kind === "forgottenAttachment")).toBe(true)
  })

  it("does not raise a warning for external recipients (the badge covers it)", () => {
    const model = buildReviewModel(snapshot({ recipients: [externalA, externalB] }), defaultConfig)
    expect(model.warnings.some(w => w.kind === "externalRecipients")).toBe(false)
    // The external addresses are still tracked (for the per-recipient badge).
    expect(model.externalEmails).toHaveLength(2)
  })

  it("requires recipient confirmation only when there are recipients", () => {
    const withRecipients = buildReviewModel(
      snapshot({ recipients: [internal, externalA, externalB] }),
      defaultConfig,
    )
    const withoutRecipients = buildReviewModel(snapshot({ recipients: [] }), defaultConfig)
    expect(withRecipients.requireRecipientConfirmation).toBe(true)
    expect(withoutRecipients.requireRecipientConfirmation).toBe(false)
  })

  it("requires attachment confirmation only when there are attachments", () => {
    const withFile = buildReviewModel(snapshot({ attachments: [realFile] }), defaultConfig)
    const withoutFile = buildReviewModel(snapshot({ attachments: [] }), defaultConfig)
    expect(withFile.requireAttachmentConfirmation).toBe(true)
    expect(withoutFile.requireAttachmentConfirmation).toBe(false)
  })

  it("floors and clamps the send delay to a non-negative integer", () => {
    const negative = buildReviewModel(snapshot({}), config({ sendDelaySeconds: -3 }))
    const fractional = buildReviewModel(snapshot({}), config({ sendDelaySeconds: 4.9 }))
    expect(negative.sendDelaySeconds).toBe(0)
    expect(fractional.sendDelaySeconds).toBe(4)
  })

  it("produces a JSON-serializable model", () => {
    const model = buildReviewModel(
      snapshot({ recipients: [externalA], attachments: [realFile] }),
      defaultConfig,
    )
    expect(() => JSON.stringify(model)).not.toThrow()
  })
})

describe("initialReviewState", () => {
  it("starts confirmations satisfied when they are not required", () => {
    const model = buildReviewModel(snapshot({}), config({ requireBodyConfirmation: false }))
    const state = initialReviewState(model)
    expect(state.subjectConfirmed).toBe(true)
    expect(state.bodyConfirmed).toBe(true)
  })
})

describe("canSend", () => {
  function modelWith(overrides: Partial<MessageSnapshot>, cfg: Config): ReviewModel {
    return buildReviewModel(snapshot(overrides), cfg)
  }

  it("does not gate on the send delay; the countdown runs after Send", () => {
    const model = modelWith({}, config({ sendDelaySeconds: 180, requireBodyConfirmation: false }))
    const state = initialReviewState(model)
    expect(canSend(model, state)).toBe(true)
  })

  it("allows a plain message once the body is confirmed", () => {
    const model = modelWith({}, config({ sendDelaySeconds: 0 }))
    const state = { ...initialReviewState(model), bodyConfirmed: true }
    expect(canSend(model, state)).toBe(true)
  })

  it("blocks until the body is confirmed", () => {
    const model = modelWith({}, config({ sendDelaySeconds: 0 }))
    const state = initialReviewState(model)
    expect(canSend(model, state)).toBe(false)
  })

  it("requires a populated subject only when opted in and does not warn that it is empty", () => {
    const cfg = config({ requireBodyConfirmation: false, requireSubjectConfirmation: true })
    const model = modelWith({ subject: "Order 42" }, cfg)
    expect(model.warnings).toEqual([])
    const state = initialReviewState(model)
    expect(canSend(model, state)).toBe(false)
    expect(canSend(model, { ...state, subjectConfirmed: true })).toBe(true)
    const blank = modelWith({ subject: " " }, cfg)
    expect(blank.warnings.map(warning => warning.kind)).toEqual(["emptySubject"])
    expect(blank.requireSubjectConfirmation).toBe(true)
  })

  it.each([internal, externalA])("requires every custom check for $displayName", recipient => {
    const model = modelWith(
      { recipients: [recipient] },
      config({
        customChecks: ["Dates", "Prices"],
        requireRecipientConfirmation: false,
        requireBodyConfirmation: false,
      }),
    )
    const state = initialReviewState(model)
    expect(canSend(model, state)).toBe(false)
    const partial = withIndex(state.confirmedCustomChecks, 1, true)
    expect(canSend(model, { ...state, confirmedCustomChecks: partial })).toBe(false)
    const full = withIndex(partial, 0, true)
    expect(canSend(model, { ...state, confirmedCustomChecks: full })).toBe(true)
    expect(canSend(model, { ...state, confirmedCustomChecks: withIndex(full, 1, false) })).toBe(
      false,
    )
    expect(state.confirmedCustomChecks.size).toBe(0)
  })

  it("allows an empty subject after explicit confirmation", () => {
    const model = modelWith({ subject: " " }, config({ sendDelaySeconds: 0 }))
    const initial = { ...initialReviewState(model), bodyConfirmed: true }
    expect(canSend(model, initial)).toBe(false)

    const confirmed = { ...initial, subjectConfirmed: true }
    expect(canSend(model, confirmed)).toBe(true)
  })

  it("blocks until every attachment is confirmed one by one", () => {
    const secondFile: Attachment = { id: "3", name: "data.csv", size: 2000, isInline: false }
    const model = modelWith(
      { attachments: [realFile, secondFile] },
      config({ sendDelaySeconds: 0, requireBodyConfirmation: false }),
    )
    const partial = { ...initialReviewState(model), confirmedAttachments: new Set([0]) }
    expect(canSend(model, partial)).toBe(false)
    const full = { ...initialReviewState(model), confirmedAttachments: new Set([0, 1]) }
    expect(canSend(model, full)).toBe(true)
  })

  it("blocks until every recipient is confirmed one by one", () => {
    // Several recipients spanning To and Cc, mixed internal and external.
    const model = modelWith(
      { recipients: [internal, externalA, externalB] },
      config({ sendDelaySeconds: 0, requireBodyConfirmation: false }),
    )
    const partial = {
      ...initialReviewState(model),
      confirmedRecipients: new Set([0, 1]),
    }
    expect(canSend(model, partial)).toBe(false)
    const full = {
      ...initialReviewState(model),
      confirmedRecipients: new Set([0, 1, 2]),
    }
    expect(canSend(model, full)).toBe(true)
  })
})
