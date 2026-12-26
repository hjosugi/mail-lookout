/// <reference types="office-js" />

/**
 * Read the message being composed into a plain snapshot.
 *
 * Read the fields in parallel. A failed read is different from an empty
 * field: neither the pane nor the send event may approve a partial draft.
 */

import { defaultConfig } from "../config/defaults"
import { mentionsAttachment } from "../domain/attachments"
import type { Attachment, FieldRecipient, MessageSnapshot, RecipientField } from "../domain/types"
import { normalizeEmailAddress } from "../domain/recipients"
import { promisify } from "./officeAsync"

/** Map host recipient details to our recipient type. */
function mapRecipients(
  details: readonly Office.EmailAddressDetails[],
  field: RecipientField,
): FieldRecipient[] {
  return details.map(detail => ({
    field,
    displayName: detail.displayName ?? "",
    emailAddress: normalizeEmailAddress(detail.emailAddress ?? ""),
  }))
}

/** Map host attachment details to our attachment type. */
function mapAttachments(details: readonly Office.AttachmentDetailsCompose[]): Attachment[] {
  return details.map(detail => ({
    id: detail.id,
    name: detail.name,
    size: typeof detail.size === "number" ? detail.size : null,
    isInline: detail.isInline === true,
  }))
}

/** Distinguish even identical messages in separate compose windows. */
async function composeSessionId(item: Office.MessageCompose): Promise<string | undefined> {
  const session = item.sessionData
  if (!session) {
    return undefined
  }
  const key = "mailLookoutDraft"
  const data = await promisify<object>(cb => session.getAllAsync(cb))
  const id = (data as Record<string, unknown> | null)?.[key]
  if (typeof id === "string" && id.length > 0) {
    return id
  }
  const fresh = crypto.randomUUID()
  await promisify<void>(cb => session.setAsync(key, fresh, cb))
  return fresh
}

// HostConfig can return just the current reply in conversation view. Only
// make these optional calls if the full text could trigger a warning. The
// full read remains mandatory and is always included in the fingerprint.
async function readReplyBody(
  item: Office.MessageCompose,
  full: string,
): Promise<string | undefined> {
  const mode = Office.MailboxEnums?.BodyMode?.HostConfig
  if (mode === undefined || !item.getComposeTypeAsync) return undefined
  try {
    const [type, current] = await Promise.all([
      promisify<{ composeType: Office.MailboxEnums.ComposeType }>(cb =>
        item.getComposeTypeAsync(cb),
      ),
      promisify<string>(cb => item.body.getAsync(Office.CoercionType.Text, { bodyMode: mode }, cb)),
    ])
    const reply = current.trim()
    if (
      type.composeType === Office.MailboxEnums.ComposeType.Reply &&
      reply &&
      reply !== full.trim() &&
      full.trimStart().startsWith(reply)
    ) {
      return reply
    }
  } catch {
    // Unsupported host or missing response. Keep the full-text warning.
  }
  return undefined
}

export async function collectSnapshot(item: Office.MessageCompose): Promise<MessageSnapshot> {
  const [subject, body, to, cc, bcc, attachments, sessionId] = await Promise.all([
    promisify<string>(cb => item.subject.getAsync(cb)),
    promisify<string>(cb => item.body.getAsync(Office.CoercionType.Text, cb)),
    promisify<Office.EmailAddressDetails[]>(cb => item.to.getAsync(cb)),
    promisify<Office.EmailAddressDetails[]>(cb => item.cc.getAsync(cb)),
    promisify<Office.EmailAddressDetails[]>(cb => item.bcc.getAsync(cb)),
    promisify<Office.AttachmentDetailsCompose[]>(cb => item.getAttachmentsAsync(cb)),
    composeSessionId(item),
  ])

  const recipients: FieldRecipient[] = [
    ...mapRecipients(to, "to"),
    ...mapRecipients(cc, "cc"),
    ...mapRecipients(bcc, "bcc"),
  ]

  const senderEmail: string = normalizeEmailAddress(
    Office.context.mailbox.userProfile.emailAddress ?? "",
  )
  const keywords = defaultConfig.attachmentKeywords
  const checkQuote =
    !attachments.some(a => !a.isInline) &&
    !mentionsAttachment(subject, keywords) &&
    mentionsAttachment(body, keywords)

  return {
    subject,
    body,
    replyBody: checkQuote ? await readReplyBody(item, body) : undefined,
    recipients,
    attachments: mapAttachments(attachments),
    senderEmail,
    sessionId,
  }
}
