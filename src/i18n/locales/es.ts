import type { Messages } from "../types"

export const es: Messages = {
  dialog: {
    title: "Revisar antes de enviar",
    intro:
      "Revisa los destinatarios, los datos adjuntos y el cuerpo del mensaje antes de enviarlo.",
    sendNow: "Enviar ahora",
    backToEdit: "Volver al borrador",
    cancelSend: "Cancelar",
    sendingInSeconds: seconds => `Envío en ${seconds} s…`,
    delayLabel: "Retraso del envío",
    delayUnitMinutes: "min",
    delayImmediateHint: "Escribe 0 para enviar de inmediato. Puedes usar décimas de minuto.",
  },
  sections: {
    recipients: "Destinatarios",
    attachments: "Datos adjuntos",
    subject: "Asunto",
    body: "Cuerpo del mensaje",
    customChecks: "Comprobaciones personalizadas",
  },
  fields: {
    to: "Para",
    cc: "Cc",
    bcc: "Cco",
  },
  recipients: {
    externalBadge: "Externo",
    internalBadge: "Interno",
    confirmHint: "Revisa cada destinatario.",
    none: "Sin destinatarios",
  },
  attachments: {
    none: "Sin datos adjuntos",
    confirmHint: "Revisa cada archivo adjunto.",
  },
  body: {
    confirm: "He revisado el cuerpo del mensaje",
    empty: "(Sin texto)",
  },
  subject: {
    empty: "(Sin asunto)",
    confirm: "He revisado el asunto",
    confirmEmpty: "Enviar sin asunto",
  },
  warnings: {
    emptySubject: "El asunto está vacío.",
    forgottenAttachment: "El mensaje menciona un archivo adjunto, pero no se ha adjuntado ninguno.",
    externalRecipients: count =>
      count === 1 ? `Hay ${count} destinatario externo.` : `Hay ${count} destinatarios externos.`,
  },
  smartAlert: {
    prompt: "Revisa el mensaje antes de enviarlo.",
    waiting: "El envío está en espera.",
    openReview: "Abrir revisión",
    showWaiting: "Ver estado",
    action: (label, waiting) =>
      waiting
        ? `Selecciona «${label}» para ver el estado del envío.`
        : `Selecciona «${label}» para revisar cada elemento.`,
  },
  taskPane: {
    title: "Revisar antes de enviar",
    intro: "",
    confirm: "Enviar",
    holding: "En espera de envío…",
    sending: "Enviando…",
    unconfirmed:
      "Outlook no ha confirmado el envío. Revisa Elementos enviados y la Bandeja de salida antes de volver a enviar el mensaje.",
    sendFailed: "No se pudo enviar. Inténtalo de nuevo.",
    changed:
      "Ha cambiado el borrador o la lista de comprobación. Vuelve a revisar el mensaje antes de enviarlo.",
    scheduled: "El envío está programado. Vuelve a Outlook para enviarlo más tarde.",
    loadFailed: "No se pudo cargar el panel de revisión. Vuelve al borrador para revisarlo.",
  },
  firstRun: {
    title: "Te damos la bienvenida a Mail Lookout",
    valueProposition: "Detecta errores habituales antes de enviar un correo.",
    recipientFeature: "Se destacan los destinatarios externos y puedes comprobar cada dirección.",
    contentFeature: "Revisa los datos adjuntos, el asunto y el cuerpo antes de enviar el mensaje.",
    delayFeature: "Tras la revisión, puedes cancelar el envío durante la cuenta atrás.",
    activationTitle: "Revisión automática al enviar",
    activationBody:
      "Mail Lookout usa LaunchEvents y Smart Alerts de Outlook. Al seleccionar «Enviar», lee los destinatarios, los metadatos de los archivos adjuntos, el asunto y el cuerpo del borrador. Puede detener el envío hasta que termines la revisión.",
    activationLimit: "No se revisan los mensajes con envío programado.",
    privacySummary:
      "La revisión se realiza en el complemento de Outlook. El contenido del borrador no se envía a un servidor independiente de Mail Lookout.",
    legalLinksLabel: "Información legal",
    privacyPolicy: "Directiva de privacidad",
    termsOfUse: "Términos de uso",
    start: "Comenzar",
    loading: "Cargando la revisión…",
  },
  waiting: {
    othersTitle: "Otros mensajes pendientes",
    settingsTitle: "Pendientes de envío",
    empty: "No hay mensajes pendientes de envío.",
    recipients: count => (count === 1 ? `${count} destinatario` : `${count} destinatarios`),
    remaining: text => `Quedan ${text}`,
    capReached: max =>
      `Se ha alcanzado el límite de ${max} mensajes en espera. Espera a que se envíe uno.`,
    retry: "Reintentar",
    keepOpen:
      "Mantén abierto este panel. Si lo vuelves a abrir antes de que termine la cuenta atrás, esta se reanudará. Después, tendrás que seleccionar «Enviar» de nuevo.",
    unloadWarning:
      "Cerrar el panel interrumpe el envío. La cuenta atrás se reanudará si vuelves a abrirlo a tiempo. ¿Quieres continuar?",
  },
  cancel: {
    notSent: "El mensaje no se ha enviado. Vuelve al borrador para revisarlo.",
    returnLabel: "Volver al borrador",
  },
  settings: {
    title: "Configuración",
    intro: "La configuración se guarda en tu buzón de Outlook.",
    domainsLabel: "Dominios internos",
    domainsHint:
      "Un dominio por línea. Los destinatarios de otros dominios se consideran externos.",
    delayLabel: "Espera predeterminada",
    delayHint:
      "La cuenta atrás empieza al confirmar la revisión. Escribe 0 para enviar de inmediato.",
    delayUnit: "min",
    checksLabel: "Comprobaciones obligatorias",
    checksHint:
      "Aunque desactives la revisión del asunto, tendrás que confirmar si lo dejas vacío.",
    requireRecipients: "Confirmar cada destinatario",
    requireAttachments: "Confirmar cada archivo adjunto",
    requireSubject: "Confirmar siempre el asunto",
    requireBody: "Confirmar el cuerpo del mensaje",
    customChecksHint:
      "Una comprobación por línea. Todas son obligatorias tanto para mensajes internos como externos.",
    customChecksExample:
      "Revisar la fecha de entrega\nComprobar cantidades y precios\nCotejar el número de pedido",
    customChecksLimit: (count, length) =>
      `Puedes añadir hasta ${count} comprobaciones de ${length} caracteres cada una.`,
    strictnessLabel: "Si se bloquea el envío",
    allowSendAnyway: "Ofrecer «Enviar de todos modos»",
    allowSendAnywayHint: "Activa esta opción para que Outlook permita omitir la revisión.",
    allowSendAnywayLimit:
      "Si Mail Lookout no se carga, Outlook podría permitir el envío sin revisión con independencia de esta opción.",
    save: "Guardar",
    saved: "Guardado.",
    loadFailed:
      "Outlook no pudo cargar la configuración. Vuelve a abrirla para intentarlo de nuevo.",
    saveFailed: "Outlook no pudo guardar la configuración. Inténtalo de nuevo.",
    reset: "Restablecer valores predeterminados",
    invalid: "Revisa los datos. Debes indicar al menos un dominio interno.",
  },
}
