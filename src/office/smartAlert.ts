/// <reference types="office-js" />

import { browserStorage, type StorageLike } from "./browserStorage"
export type { StorageLike } from "./browserStorage"
import type { ReviewModel } from "../domain/review"
import type { MessageSnapshot } from "../domain/types"
import { getMessages } from "../i18n/catalog"
import type { LocaleTag } from "../i18n/catalog"
import type { Messages } from "../i18n/types"

const CONFIRMATION_STORAGE_KEY = "mail-lookout:send-confirmations"
// A confirmation is written right before sendAsync and consumed by the
// re-fired OnMessageSend almost immediately, so the token only needs to
// live for that round-trip. Keeping it short bounds the window in which a
// left-over (unconsumed) token — e.g. after a failed send — could let a
// manual resend of the identical draft skip the review.
const CONFIRMATION_TTL_MS = 2 * 60 * 1000
// Separate browser runtimes can round their clocks differently.
const CLOCK_SKEW_MS = 1000
const MAX_ALERT_MESSAGE_LENGTH = 500
export const REVIEW_PANE_COMMAND_ID = "ReviewPaneButton"

/**
 * Confirmations are a map of fingerprint -> expiry, so several messages
 * can be confirmed and sent independently without one clobbering another.
 * The in-memory copy only covers the case where localStorage throws (a
 * reused event runtime); when storage works it is the source of truth.
 */
type Confirmations = Record<string, number>

const memoryConfirmations = new WeakMap<StorageLike, Confirmations>()

function parseConfirmations(raw: string): Confirmations {
  const map: Confirmations = {}
  const parsed = JSON.parse(raw) as Record<string, unknown>
  if (typeof parsed === "object" && parsed !== null) {
    for (const [fingerprint, expiresAt] of Object.entries(parsed)) {
      if (typeof expiresAt === "number" && Number.isSafeInteger(expiresAt)) {
        map[fingerprint] = expiresAt
      }
    }
  }
  return map
}

function pruneExpired(map: Confirmations, now: number): Confirmations {
  for (const fingerprint of Object.keys(map)) {
    const expiresAt = map[fingerprint]
    if (
      expiresAt === undefined ||
      expiresAt < now ||
      expiresAt > now + CONFIRMATION_TTL_MS + CLOCK_SKEW_MS
    ) {
      delete map[fingerprint]
    }
  }
  return map
}

function readConfirmations(
  storage: StorageLike,
  now: number,
): { map: Confirmations; volatile: boolean } {
  let raw: string | null
  try {
    raw = storage.getItem(CONFIRMATION_STORAGE_KEY)
  } catch {
    return { map: pruneExpired(memoryConfirmations.get(storage) ?? {}, now), volatile: true }
  }
  memoryConfirmations.delete(storage)
  try {
    return { map: pruneExpired(raw ? parseConfirmations(raw) : {}, now), volatile: false }
  } catch {
    // Never resurrect an approval from memory after a corrupt read.
    return { map: {}, volatile: false }
  }
}

function writeConfirmations(storage: StorageLike, map: Confirmations, volatile: boolean): boolean {
  if (volatile) {
    memoryConfirmations.set(storage, map)
    return true
  }
  try {
    if (Object.keys(map).length === 0) {
      storage.removeItem(CONFIRMATION_STORAGE_KEY)
    } else {
      storage.setItem(CONFIRMATION_STORAGE_KEY, JSON.stringify(map))
    }
    return true
  } catch {
    // A persistent approval that we cannot remove is not a one-use approval.
    return false
  }
}

export function needsSmartAlertConfirmation(model: ReviewModel): boolean {
  return (
    model.requireSubjectConfirmation ||
    model.requireRecipientConfirmation ||
    model.requireAttachmentConfirmation ||
    model.requireBodyConfirmation ||
    model.customChecks.length > 0 ||
    model.warnings.length > 0
  )
}

/** Bind saved ticks, countdowns and one-use confirmations to the same checklist. */
export function snapshotFingerprint(snapshot: MessageSnapshot, model: ReviewModel): string {
  const raw = JSON.stringify({
    subject: snapshot.subject,
    externalEmails: model.externalEmails,
    defaultDelay: model.sendDelaySeconds,
    body: snapshot.body,
    replyBody: snapshot.replyBody,
    senderEmail: snapshot.senderEmail,
    recipients: snapshot.recipients,
    attachments: snapshot.attachments,
    requireRecipients: model.requireRecipientConfirmation,
    requireAttachments: model.requireAttachmentConfirmation,
    requireSubject: model.requireSubjectConfirmation,
    requireBody: model.requireBodyConfirmation,
    customChecks: model.customChecks,
  })
  return `v3:${snapshot.sessionId ?? ""}:${hashString(raw)}`
}

export function rememberConfirmation(
  fingerprint: string,
  storage: StorageLike = browserStorage,
  now = Date.now(),
): boolean {
  const { map, volatile } = readConfirmations(storage, now)
  map[fingerprint] = now + CONFIRMATION_TTL_MS
  return writeConfirmations(storage, map, volatile) && !volatile
}

export function consumeConfirmation(
  fingerprint: string,
  storage: StorageLike = browserStorage,
  now = Date.now(),
): boolean {
  const { map, volatile } = readConfirmations(storage, now)
  if (!Object.hasOwn(map, fingerprint)) {
    return false
  }
  delete map[fingerprint]
  return writeConfirmations(storage, map, volatile)
}

/**
 * The runtime relaxation of the manifest's SendMode.
 *
 * The manifest declares SoftBlock. Office.js allows an override only to
 * "promptUser", so this can add a "Send Anyway" button to a canceled
 * send but can never take one away. Returning undefined leaves the
 * declared SoftBlock in force, which is the default.
 *
 * The literal is deliberate. `Office.MailboxEnums.SendModeOverride` is a
 * runtime global, and reading it here would drag the Office global into
 * every caller and every test of this pure module. The option type
 * accepts the string, and there is exactly one legal value.
 */
export function sendModeOverrideFor(
  allowSendAnyway: boolean,
): Office.SmartAlertsEventCompletedOptions["sendModeOverride"] {
  return allowSendAnyway ? "promptUser" : undefined
}

export function smartAlertCancelOptions(
  locale: LocaleTag,
  waiting: boolean,
  allowSendAnyway: boolean,
): Office.SmartAlertsEventCompletedOptions {
  const messages = getMessages(locale)
  return {
    allowEvent: false,
    errorMessage: buildSmartAlertMessage(messages, false, waiting),
    errorMessageMarkdown: buildSmartAlertMessage(messages, true, waiting),
    cancelLabel: waiting ? messages.smartAlert.showWaiting : messages.smartAlert.openReview,
    commandId: REVIEW_PANE_COMMAND_ID,
    sendModeOverride: sendModeOverrideFor(allowSendAnyway),
  }
}

export function buildSmartAlertMessage(
  messages: Messages,
  markdown: boolean,
  waiting: boolean,
): string {
  // Title, one prompt line, then the action spelled out. The prompt line
  // must stay — a title-only message makes Outlook drop the action button,
  // leaving only "Don't send". We name the action button in the text too,
  // since Outlook (not us) styles "Don't send" as the prominent button.
  // Warnings and detail live in the review pane, not here.
  const body = waiting ? messages.smartAlert.waiting : messages.smartAlert.prompt
  const label = waiting ? messages.smartAlert.showWaiting : messages.smartAlert.openReview
  const action = messages.smartAlert.action(label, waiting)
  const title = markdown ? strong(messages.dialog.title) : messages.dialog.title
  const lines = [title, body, action]

  const escaped = markdown ? lines.map(escapeMarkdown) : lines
  if (markdown) {
    escaped[0] = title
  }
  return truncate(escaped.join("\n\n"), MAX_ALERT_MESSAGE_LENGTH)
}

function hashString(value: string): string {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(36)
}

function strong(value: string): string {
  return `**${escapeMarkdown(value)}**`
}

function escapeMarkdown(value: string): string {
  return value.replace(/([\\*_[\]()])/g, "\\$1")
}

function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) {
    return value
  }
  return `${value.slice(0, maxLength - 1)}…`
}
