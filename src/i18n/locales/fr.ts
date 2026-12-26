import type { Messages } from "../types"

export const fr: Messages = {
  dialog: {
    title: "Vérifier avant l’envoi",
    intro: "Vérifiez les destinataires, les pièces jointes et le corps du message avant l’envoi.",
    sendNow: "Envoyer maintenant",
    backToEdit: "Retour au brouillon",
    cancelSend: "Annuler",
    sendingInSeconds: seconds => `Envoi dans ${seconds} s…`,
    delayLabel: "Délai d’envoi",
    delayUnitMinutes: "min",
    delayImmediateHint:
      "Saisissez 0 pour envoyer immédiatement. Les dixièmes de minute sont acceptés.",
  },
  sections: {
    recipients: "Destinataires",
    attachments: "Pièces jointes",
    subject: "Objet",
    body: "Corps du message",
    customChecks: "Vérifications personnalisées",
  },
  fields: {
    to: "À",
    cc: "Cc",
    bcc: "Cci",
  },
  recipients: {
    externalBadge: "Externe",
    internalBadge: "Interne",
    confirmHint: "Vérifiez chaque destinataire.",
    none: "Aucun destinataire",
  },
  attachments: {
    none: "Aucune pièce jointe",
    confirmHint: "Vérifiez chaque pièce jointe.",
  },
  body: {
    confirm: "J’ai vérifié le corps du message",
    empty: "(Message vide)",
  },
  subject: {
    empty: "(Sans objet)",
    confirm: "J’ai vérifié l’objet",
    confirmEmpty: "Envoyer sans objet",
  },
  warnings: {
    emptySubject: "L’objet est vide.",
    forgottenAttachment: "Le message mentionne une pièce jointe, mais aucun fichier n’est joint.",
    externalRecipients: count =>
      count === 1 ? `${count} destinataire externe.` : `${count} destinataires externes.`,
  },
  smartAlert: {
    prompt: "Ce message doit être vérifié.",
    waiting: "L’envoi est en attente.",
    openReview: "Vérifier",
    showWaiting: "Voir le statut",
    action: (label, waiting) =>
      waiting
        ? `Sélectionnez « ${label} » pour consulter le statut de l’envoi.`
        : `Sélectionnez « ${label} » pour vérifier chaque élément.`,
  },
  taskPane: {
    title: "Vérifier avant l’envoi",
    intro: "",
    confirm: "Envoyer",
    holding: "En attente d’envoi…",
    sending: "Envoi en cours…",
    unconfirmed:
      "Outlook n’a pas confirmé l’envoi. Vérifiez les éléments envoyés et la boîte d’envoi avant de réessayer.",
    sendFailed: "Échec de l’envoi. Réessayez.",
    changed: "Le brouillon ou la liste a changé. Refaites la vérification avant l’envoi.",
    scheduled: "L’envoi est planifié. Revenez dans Outlook pour envoyer le message plus tard.",
    loadFailed:
      "Impossible de charger le volet de vérification. Revenez au brouillon pour le vérifier.",
  },
  firstRun: {
    title: "Bienvenue dans Mail Lookout",
    valueProposition: "Repérez les erreurs courantes avant d’envoyer vos e-mails.",
    recipientFeature:
      "Les destinataires externes sont signalés et chaque adresse doit être vérifiée.",
    contentFeature: "Vérifiez les pièces jointes, l’objet et le corps du message avant l’envoi.",
    delayFeature: "Après la vérification, vous pouvez annuler l’envoi pendant le compte à rebours.",
    activationTitle: "Vérification automatique à l’envoi",
    activationBody:
      "Mail Lookout utilise les fonctions LaunchEvents et Smart Alerts d’Outlook. Lorsque vous sélectionnez « Envoyer », il lit les destinataires, les métadonnées des pièces jointes, l’objet et le texte du brouillon. Il peut suspendre l’envoi jusqu’à la fin de la vérification.",
    activationLimit: "Les messages dont l’envoi est planifié ne sont pas vérifiés.",
    privacySummary:
      "La vérification se déroule dans le complément Outlook. Le contenu du brouillon n’est pas envoyé à un serveur Mail Lookout distinct.",
    legalLinksLabel: "Informations légales",
    privacyPolicy: "Politique de confidentialité",
    termsOfUse: "Conditions d’utilisation",
    start: "Commencer",
    loading: "Chargement de la liste…",
  },
  waiting: {
    othersTitle: "Autres messages en attente",
    settingsTitle: "En attente d’envoi",
    empty: "Aucun message en attente d’envoi.",
    recipients: count => (count === 1 ? `${count} destinataire` : `${count} destinataires`),
    remaining: text => `Temps restant : ${text}`,
    capReached: max =>
      `La limite de ${max} messages en attente est atteinte. Attendez l’envoi de l’un d’eux.`,
    retry: "Réessayer",
    keepOpen:
      "Gardez ce volet ouvert. Rouvrez-le avant la fin du compte à rebours pour le reprendre. Passé ce délai, sélectionnez à nouveau « Envoyer ».",
    unloadWarning:
      "Fermer le volet suspend l’envoi. Le compte à rebours reprend si vous le rouvrez avant la fin du délai. Continuer ?",
  },
  cancel: {
    notSent: "Le message n’a pas été envoyé. Revenez au brouillon pour le vérifier.",
    returnLabel: "Retour au brouillon",
  },
  settings: {
    title: "Paramètres",
    intro: "Les paramètres sont enregistrés dans votre boîte aux lettres Outlook.",
    domainsLabel: "Domaines internes",
    domainsHint:
      "Un domaine par ligne. Les destinataires des autres domaines sont considérés comme externes.",
    delayLabel: "Délai par défaut",
    delayHint:
      "Le compte à rebours commence après validation. Saisissez 0 pour envoyer immédiatement.",
    delayUnit: "min",
    checksLabel: "Vérifications obligatoires",
    checksHint:
      "Un objet vide doit être confirmé même si la vérification de l’objet est désactivée.",
    requireRecipients: "Confirmer chaque destinataire",
    requireAttachments: "Confirmer chaque pièce jointe",
    requireSubject: "Toujours confirmer l’objet",
    requireBody: "Confirmer le corps du message",
    customChecksHint:
      "Une vérification par ligne. Chaque point est obligatoire pour les messages internes et externes.",
    customChecksExample:
      "Vérifier la date de livraison\nVérifier les quantités et les prix\nComparer la référence de commande",
    customChecksLimit: (count, length) => `Jusqu’à ${count} points de ${length} caractères chacun.`,
    strictnessLabel: "Si l’envoi est bloqué",
    allowSendAnyway: "Proposer « Envoyer quand même »",
    allowSendAnywayHint:
      "Activez cette option pour permettre à Outlook de proposer d’ignorer la vérification.",
    allowSendAnywayLimit:
      "Si Mail Lookout ne se charge pas, Outlook peut autoriser l’envoi sans vérification, quel que soit ce réglage.",
    save: "Enregistrer",
    saved: "Enregistré.",
    loadFailed: "Outlook n’a pas pu charger vos paramètres. Rouvrez les paramètres pour réessayer.",
    saveFailed: "Outlook n’a pas pu enregistrer vos paramètres. Réessayez.",
    reset: "Rétablir les valeurs par défaut",
    invalid: "Vérifiez votre saisie. Indiquez au moins un domaine interne.",
  },
}
