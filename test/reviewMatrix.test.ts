import { describe, expect, it } from "vitest"
import { defaultConfig } from "@/config/defaults"
import { buildReviewModel, canSend, initialReviewState } from "@/domain/review"
import type { MessageSnapshot } from "@/domain/types"
import { needsSmartAlertConfirmation } from "@/office/smartAlert"

const destinations: Record<string, MessageSnapshot["recipients"]> = {
  none: [],
  internal: [{ field: "to", displayName: "A", emailAddress: "a@example.test" }],
  external: [{ field: "bcc", displayName: "B", emailAddress: "b@other.test" }],
  mixed: [
    { field: "to", displayName: "A", emailAddress: "a@example.test" },
    { field: "cc", displayName: "B", emailAddress: "b@other.test" },
    { field: "bcc", displayName: "B", emailAddress: "b@other.test" },
  ],
}
const file = { id: "1", name: "order.pdf", size: 32, isInline: false }
const image = { id: "2", name: "inline.png", size: null, isInline: true }

// Enumerate each independent switch, including the custom-only and warnings-only cases.
// The expected gate is derived from fixture data, not the computed model flags.
describe.each(Object.entries(destinations))("review matrix for %s recipients", (_, recipients) => {
  for (const subject of ["   ", "Order"]) {
    for (const body of ["Details", "Please see attached"]) {
      it(`checks all options and attachment types for "${subject}" / "${body}"`, () => {
        for (const attachments of [[], [image], [image, file]]) {
          for (let mask = 0; mask < 32; mask++) {
            const snapshot = {
              subject,
              body,
              recipients,
              attachments,
              senderEmail: "me@example.test",
            }
            const options = {
              ...defaultConfig,
              internalDomains: ["example.test"],
              requireSubjectConfirmation: Boolean(mask & 1),
              requireBodyConfirmation: Boolean(mask & 2),
              requireRecipientConfirmation: Boolean(mask & 4),
              requireAttachmentConfirmation: Boolean(mask & 8),
              customChecks: mask & 16 ? ["Date", "Price"] : [],
            }
            const model = buildReviewModel(snapshot, options)
            const blank = !subject.trim()
            const missing = body.includes("attached") && !attachments.includes(file)
            const needsSubject = blank || options.requireSubjectConfirmation
            const needsRecipients = recipients.length > 0 && options.requireRecipientConfirmation
            const needsFiles = attachments.includes(file) && options.requireAttachmentConfirmation
            const requiresTicks =
              needsSubject ||
              options.requireBodyConfirmation ||
              needsRecipients ||
              needsFiles ||
              options.customChecks.length > 0
            const initial = initialReviewState(model)
            const full = {
              subjectConfirmed: true,
              bodyConfirmed: true,
              confirmedRecipients: new Set(recipients.map((_, index) => index)),
              confirmedAttachments: new Set([0]),
              confirmedCustomChecks: new Set([0, 1]),
            }
            const description = `mask=${mask} attachments=${attachments.length}`
            expect(needsSmartAlertConfirmation(model), description).toBe(requiresTicks || missing)
            expect(canSend(model, initial), description).toBe(!requiresTicks)
            expect(canSend(model, full), description).toBe(true)
            expect(canSend(model, { ...full, subjectConfirmed: false }), description).toBe(
              !needsSubject,
            )
            expect(canSend(model, { ...full, bodyConfirmed: false }), description).toBe(
              !options.requireBodyConfirmation,
            )
            expect(
              canSend(model, { ...full, confirmedAttachments: new Set([1]) }),
              description,
            ).toBe(!needsFiles)
            expect(
              canSend(model, { ...full, confirmedCustomChecks: new Set([0, 2]) }),
              description,
            ).toBe(!options.customChecks.length)
            for (const i of full.confirmedRecipients) {
              const missingOne = new Set(full.confirmedRecipients)
              missingOne.delete(i)
              missingOne.add(99)
              expect(
                canSend(model, { ...full, confirmedRecipients: missingOne }),
                description,
              ).toBe(!needsRecipients)
            }
          }
        }
      })
    }
  }
})
