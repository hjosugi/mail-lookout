import type { Messages } from "../types"

/** English messages. */
export const en: Messages = {
  dialog: {
    title: "Review before sending",
    intro: "Review the recipients, attachments, and body before sending.",
    sendNow: "Send now",
    backToEdit: "Back to draft",
    cancelSend: "Cancel",
    sendingInSeconds: seconds => `Sending in ${seconds}s…`,
    delayLabel: "Send delay",
    delayUnitMinutes: "min",
    delayImmediateHint: "0 = send immediately. You can enter tenths of a minute.",
  },
  sections: {
    recipients: "Recipients",
    attachments: "Attachments",
    subject: "Subject",
    body: "Body",
    customChecks: "Custom checks",
  },
  fields: {
    to: "To",
    cc: "Cc",
    bcc: "Bcc",
  },
  recipients: {
    externalBadge: "External",
    internalBadge: "Internal",
    confirmHint: "Review each recipient.",
    none: "No recipients",
  },
  attachments: {
    none: "No attachments",
    confirmHint: "Review each attachment.",
  },
  body: {
    confirm: "I reviewed the body",
    empty: "(No body text)",
  },
  subject: {
    empty: "(No subject)",
    confirm: "I reviewed the subject",
    confirmEmpty: "Send without a subject",
  },
  warnings: {
    emptySubject: "The subject is empty.",
    forgottenAttachment: "The body mentions an attachment, but no file is attached.",
    externalRecipients: count =>
      `There ${count === 1 ? "is" : "are"} ${count} external recipient${count === 1 ? "" : "s"}.`,
  },
  smartAlert: {
    prompt: "This message needs review.",
    waiting: "Sending is on hold.",
    openReview: "Open review",
    showWaiting: "Open status",
    action: (label, waiting) =>
      waiting
        ? `Select “${label}” to check the send status.`
        : `Select “${label}” to review each item.`,
  },
  taskPane: {
    title: "Review before sending",
    intro: "",
    confirm: "Send",
    holding: "Waiting to send…",
    sending: "Sending…",
    unconfirmed:
      "Outlook has not confirmed delivery. Check Sent Items and the Outbox before sending again.",
    sendFailed: "Couldn't send. Please try again.",
    changed: "The draft or checklist changed. Review it again before sending.",
    scheduled: "This message is scheduled. Return to Outlook to send it later.",
    loadFailed: "The review pane could not load. Return to your draft and review it.",
  },
  firstRun: {
    title: "Welcome to Mail Lookout",
    valueProposition: "Catch common email mistakes before they leave your draft.",
    recipientFeature: "Highlights external recipients and asks you to check every address.",
    contentFeature: "Checks attachments, subject, and body before the message is sent.",
    delayFeature: "Adds a cancellable countdown after you finish the review.",
    activationTitle: "Automatic send-time review",
    activationBody:
      "Mail Lookout uses Outlook LaunchEvents and Smart Alerts. It starts automatically when you select Send, reads the current draft's recipients, attachment metadata, subject, and body, and can stop the send until you finish the review.",
    activationLimit: "Scheduled Send / Send later messages are not reviewed.",
    privacySummary:
      "The review runs inside the Outlook add-in. Draft content is not sent to a separate Mail Lookout server.",
    legalLinksLabel: "Legal information",
    privacyPolicy: "Privacy policy",
    termsOfUse: "Terms of use",
    start: "Get started",
    loading: "Loading your review…",
  },
  waiting: {
    othersTitle: "Also waiting to send",
    settingsTitle: "Waiting to send",
    empty: "No messages are waiting to send.",
    recipients: count => `${count} recipient${count === 1 ? "" : "s"}`,
    remaining: text => `${text} left`,
    capReached: max => `The send-wait limit (${max}) is reached. Wait until one message sends.`,
    retry: "Retry",
    keepOpen:
      "Keep this pane open. If you reopen it before the countdown ends, it resumes. Otherwise, select Send again.",
    unloadWarning:
      "Closing this pane pauses sending. Reopening it before the deadline resumes the countdown. Continue?",
  },
  cancel: {
    notSent: "The message was not sent. Return to your draft to review it.",
    returnLabel: "Back to draft",
  },
  settings: {
    title: "Settings",
    intro: "Settings are saved to your Outlook mailbox.",
    domainsLabel: "Internal domains",
    domainsHint: "One per line. Recipients on any other domain are treated as external.",
    delayLabel: "Default wait",
    delayHint: "The countdown starts after you confirm the review. Enter 0 to send immediately.",
    delayUnit: "min",
    checksLabel: "Required checks",
    checksHint: "A blank subject still needs confirmation even if the subject check is off.",
    requireRecipients: "Confirm every recipient",
    requireAttachments: "Confirm every attachment",
    requireSubject: "Always confirm the subject",
    requireBody: "Confirm the body",
    customChecksHint:
      "Enter one check per line. Each check is required for both internal and external messages.",
    customChecksExample:
      "Check the delivery date\nVerify quantities and prices\nMatch the order reference",
    customChecksLimit: (count, length) =>
      `Use up to ${count} checks, each up to ${length} characters.`,
    strictnessLabel: "When a send is blocked",
    allowSendAnyway: "Offer Send Anyway",
    allowSendAnywayHint: "Turn this on to let Outlook offer a way to skip the review.",
    allowSendAnywayLimit:
      "If Mail Lookout can't load, Outlook may allow sending without a review regardless of this setting.",
    save: "Save",
    saved: "Saved.",
    loadFailed: "Outlook couldn't load your settings. Reopen Settings to try again.",
    saveFailed: "Outlook couldn't save your settings. Please try again.",
    reset: "Reset to defaults",
    invalid: "Check your input (at least one internal domain is required).",
  },
}
