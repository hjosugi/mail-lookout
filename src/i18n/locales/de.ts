import type { Messages } from "../types"

export const de: Messages = {
  dialog: {
    title: "Vor dem Senden prüfen",
    intro: "Prüfen Sie Empfänger, Anlagen und Nachrichtentext vor dem Senden.",
    sendNow: "Jetzt senden",
    backToEdit: "Zurück zum Entwurf",
    cancelSend: "Abbrechen",
    sendingInSeconds: seconds => `Versand in ${seconds} s…`,
    delayLabel: "Verzögerung",
    delayUnitMinutes: "Min.",
    delayImmediateHint: "0 sendet sofort. Sie können Zehntelminuten eingeben.",
  },
  sections: {
    recipients: "Empfänger",
    attachments: "Anlagen",
    subject: "Betreff",
    body: "Nachrichtentext",
    customChecks: "Eigene Prüfpunkte",
  },
  fields: {
    to: "An",
    cc: "Cc",
    bcc: "Bcc",
  },
  recipients: {
    externalBadge: "Extern",
    internalBadge: "Intern",
    confirmHint: "Prüfen Sie jeden Empfänger einzeln.",
    none: "Keine Empfänger",
  },
  attachments: {
    none: "Keine Anlagen",
    confirmHint: "Prüfen Sie jede Anlage einzeln.",
  },
  body: {
    confirm: "Ich habe den Text geprüft",
    empty: "(Kein Nachrichtentext)",
  },
  subject: {
    empty: "(Kein Betreff)",
    confirm: "Ich habe den Betreff geprüft",
    confirmEmpty: "Ohne Betreff senden",
  },
  warnings: {
    emptySubject: "Der Betreff fehlt.",
    forgottenAttachment: "Die Nachricht erwähnt eine Anlage, aber es ist keine Datei angefügt.",
    externalRecipients: count =>
      count === 1 ? `${count} externer Empfänger.` : `${count} externe Empfänger.`,
  },
  smartAlert: {
    prompt: "Bitte prüfen Sie diese Nachricht.",
    waiting: "Der Versand steht aus.",
    openReview: "Prüfung öffnen",
    showWaiting: "Status anzeigen",
    action: (label, waiting) =>
      waiting
        ? `Wählen Sie „${label}“, um den Versandstatus zu prüfen.`
        : `Wählen Sie „${label}“, um alle Punkte zu prüfen.`,
  },
  taskPane: {
    title: "Vor dem Senden prüfen",
    intro: "",
    confirm: "Senden",
    holding: "Versand in…",
    sending: "Wird gesendet…",
    unconfirmed:
      "Outlook hat den Versand nicht bestätigt. Prüfen Sie vor einem erneuten Versuch „Gesendete Elemente“ und den Postausgang.",
    sendFailed: "Senden fehlgeschlagen. Versuchen Sie es erneut.",
    changed: "Der Entwurf oder die Prüfliste wurde geändert. Prüfen Sie die Nachricht erneut.",
    scheduled:
      "Der Versand ist geplant. Kehren Sie zu Outlook zurück, um die Nachricht später zu senden.",
    loadFailed:
      "Die Prüfung konnte nicht geladen werden. Kehren Sie zum Entwurf zurück und prüfen Sie ihn.",
  },
  firstRun: {
    title: "Willkommen bei Mail Lookout",
    valueProposition: "Erkennen Sie typische Fehler, bevor Sie eine E-Mail senden.",
    recipientFeature: "Externe Empfänger sind hervorgehoben. Prüfen Sie jede Adresse einzeln.",
    contentFeature: "Prüfen Sie vor dem Senden Anlagen, Betreff und Text.",
    delayFeature: "Nach der Prüfung können Sie den Versand während des Countdowns abbrechen.",
    activationTitle: "Automatische Prüfung beim Senden",
    activationBody:
      "Mail Lookout nutzt LaunchEvents und Smart Alerts von Outlook. Wenn Sie „Senden“ wählen, liest es Empfänger, Anlagendaten, Betreff und Text des aktuellen Entwurfs und kann den Versand bis zum Abschluss der Prüfung anhalten.",
    activationLimit: "Nachrichten mit geplantem Versand werden nicht geprüft.",
    privacySummary:
      "Die Prüfung läuft im Outlook-Add-In. Der Inhalt des Entwurfs wird nicht an einen separaten Mail Lookout-Server gesendet.",
    legalLinksLabel: "Rechtliche Hinweise",
    privacyPolicy: "Datenschutzrichtlinie",
    termsOfUse: "Nutzungsbedingungen",
    start: "Loslegen",
    loading: "Prüfung wird geladen…",
  },
  waiting: {
    othersTitle: "Weitere ausstehende Nachrichten",
    settingsTitle: "Ausstehender Versand",
    empty: "Keine Nachrichten warten auf den Versand.",
    recipients: count => `${count} Empfänger`,
    remaining: text => `Noch ${text}`,
    capReached: max =>
      `Das Limit von ${max} wartenden Nachrichten ist erreicht. Warten Sie, bis eine gesendet wurde.`,
    retry: "Erneut versuchen",
    keepOpen:
      "Lassen Sie diesen Bereich geöffnet. Wenn Sie ihn vor Ablauf des Countdowns erneut öffnen, läuft er weiter. Wählen Sie danach erneut „Senden“.",
    unloadWarning:
      "Schließen hält den Versand an. Wenn Sie den Bereich vor Ablauf der Frist wieder öffnen, läuft der Countdown weiter. Fortfahren?",
  },
  cancel: {
    notSent: "Die Nachricht wurde nicht gesendet. Prüfen Sie den Entwurf erneut.",
    returnLabel: "Zum Entwurf",
  },
  settings: {
    title: "Einstellungen",
    intro: "Ihre Einstellungen werden im Outlook-Postfach gespeichert.",
    domainsLabel: "Interne Domänen",
    domainsHint: "Eine Domäne pro Zeile. Empfänger anderer Domänen gelten als extern.",
    delayLabel: "Standardwartezeit",
    delayHint: "Der Countdown beginnt nach Ihrer Bestätigung. Mit 0 senden Sie sofort.",
    delayUnit: "Min.",
    checksLabel: "Pflichtprüfungen",
    checksHint: "Ein leerer Betreff muss auch bei deaktivierter Betreffprüfung bestätigt werden.",
    requireRecipients: "Jeden Empfänger bestätigen",
    requireAttachments: "Jede Anlage bestätigen",
    requireSubject: "Betreff immer bestätigen",
    requireBody: "Nachrichtentext bestätigen",
    customChecksHint:
      "Ein Prüfpunkt pro Zeile. Jeder Punkt ist für interne und externe Nachrichten erforderlich.",
    customChecksExample: "Lieferdatum prüfen\nMengen und Preise prüfen\nBestellnummer abgleichen",
    customChecksLimit: (count, length) =>
      `Bis zu ${count} Prüfpunkte mit jeweils höchstens ${length} Zeichen.`,
    strictnessLabel: "Bei blockiertem Versand",
    allowSendAnyway: "„Trotzdem senden“ anbieten",
    allowSendAnywayHint: "Damit kann Outlook eine Option zum Überspringen der Prüfung anbieten.",
    allowSendAnywayLimit:
      "Wenn Mail Lookout nicht geladen werden kann, lässt Outlook den Versand unter Umständen unabhängig von dieser Einstellung ohne Prüfung zu.",
    save: "Speichern",
    saved: "Gespeichert.",
    loadFailed:
      "Outlook konnte die Einstellungen nicht laden. Öffnen Sie die Einstellungen erneut.",
    saveFailed: "Outlook konnte die Einstellungen nicht speichern. Versuchen Sie es erneut.",
    reset: "Standardwerte wiederherstellen",
    invalid: "Prüfen Sie Ihre Eingabe. Mindestens eine interne Domäne ist erforderlich.",
  },
}
