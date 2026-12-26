/**
 * The message contract.
 *
 * Every locale must implement this interface in full. Some
 * entries are functions because they interpolate a value, like a
 * count or a number of seconds.
 *
 * To add a language, create a new file in locales/ that exports a
 * `Messages` object, then register it in catalog.ts. The compiler
 * will tell you if you miss a key.
 */
export interface Messages {
  readonly dialog: {
    readonly title: string
    readonly intro: string
    readonly sendNow: string
    readonly backToEdit: string
    readonly cancelSend: string
    readonly sendingInSeconds: (seconds: number) => string
    /** Label for the send-delay control shown in the dialog. */
    readonly delayLabel: string
    /** Unit shown next to the minutes delay input, e.g. "min" or "分". */
    readonly delayUnitMinutes: string
    /** Hint that entering 0 sends immediately. */
    readonly delayImmediateHint: string
  }
  readonly sections: {
    readonly recipients: string
    readonly attachments: string
    readonly subject: string
    readonly body: string
    readonly customChecks: string
  }
  readonly fields: {
    readonly to: string
    readonly cc: string
    readonly bcc: string
  }
  readonly recipients: {
    readonly externalBadge: string
    readonly internalBadge: string
    readonly confirmHint: string
    readonly none: string
  }
  readonly attachments: {
    readonly none: string
    readonly confirmHint: string
  }
  readonly body: {
    readonly confirm: string
    readonly empty: string
  }
  readonly subject: {
    readonly empty: string
    readonly confirm: string
    readonly confirmEmpty: string
  }
  readonly warnings: {
    readonly emptySubject: string
    readonly forgottenAttachment: string
    readonly externalRecipients: (count: number) => string
  }
  readonly smartAlert: {
    /** One-line prompt in the built-in dialog: open the review and check items. */
    readonly prompt: string
    /** Shown in the built-in dialog while a send countdown is already running. */
    readonly waiting: string
    /** Action button: open the review pane. */
    readonly openReview: string
    /** Action button when a countdown is running: open the status pane. */
    readonly showWaiting: string
    /** Spells out the action in the message, since Outlook styles the
     * built-in "Don't send" button as the prominent one, not ours. */
    readonly action: (label: string, waiting: boolean) => string
  }
  readonly taskPane: {
    readonly title: string
    readonly intro: string
    readonly confirm: string
    /** Shown while the post-confirm countdown is running. */
    readonly holding: string
    /** Shown when the add-in programmatically sends the item. */
    readonly sending: string
    /** Shown when the programmatic send fails. */
    readonly sendFailed: string
    readonly unconfirmed: string
    readonly changed: string
    readonly scheduled: string
    readonly loadFailed: string
  }
  /** One-time onboarding shown before either task pane is used. */
  readonly firstRun: {
    readonly title: string
    readonly valueProposition: string
    readonly recipientFeature: string
    readonly contentFeature: string
    readonly delayFeature: string
    readonly activationTitle: string
    readonly activationBody: string
    readonly activationLimit: string
    readonly privacySummary: string
    readonly legalLinksLabel: string
    readonly privacyPolicy: string
    readonly termsOfUse: string
    readonly start: string
    readonly loading: string
  }
  /** The status list of messages counting down to send. */
  readonly waiting: {
    /** Heading of the task-pane banner listing other waiting messages. */
    readonly othersTitle: string
    /** Heading of the settings-pane section. */
    readonly settingsTitle: string
    /** Shown when nothing is waiting. */
    readonly empty: string
    readonly recipients: (count: number) => string
    /** Wrap a formatted remaining time, e.g. "1:05 left". */
    readonly remaining: (text: string) => string
    /** Shown when the send-wait cap is reached. */
    readonly capReached: (max: number) => string
    readonly retry: string
    /** Note under the countdown: the pane must stay open to send. */
    readonly keepOpen: string
    /** beforeunload confirmation while a countdown is running. */
    readonly unloadWarning: string
  }
  readonly cancel: {
    readonly notSent: string
    readonly returnLabel: string
  }
  /** The Settings task pane. */
  readonly settings: {
    readonly title: string
    readonly intro: string
    readonly domainsLabel: string
    readonly domainsHint: string
    readonly delayLabel: string
    readonly delayHint: string
    readonly delayUnit: string
    /** Heading for the group of checks the review pane requires. */
    readonly checksLabel: string
    readonly checksHint: string
    readonly requireRecipients: string
    readonly requireAttachments: string
    readonly requireSubject: string
    readonly requireBody: string
    readonly customChecksHint: string
    readonly customChecksExample: string
    readonly customChecksLimit: (count: number, length: number) => string
    /** Heading for the strictness control. */
    readonly strictnessLabel: string
    readonly allowSendAnyway: string
    readonly allowSendAnywayHint: string
    /** The part of the strictness note no setting can change. */
    readonly allowSendAnywayLimit: string
    readonly save: string
    readonly saved: string
    readonly saveFailed: string
    readonly loadFailed: string
    readonly reset: string
    readonly invalid: string
  }
}
