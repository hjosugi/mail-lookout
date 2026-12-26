import type { Messages } from "../types"

export const ptBR: Messages = {
  dialog: {
    title: "Revisar antes de enviar",
    intro: "Confira os destinatários, os anexos e o corpo da mensagem antes de enviar.",
    sendNow: "Enviar agora",
    backToEdit: "Voltar ao rascunho",
    cancelSend: "Cancelar",
    sendingInSeconds: seconds => `Envio em ${seconds} s…`,
    delayLabel: "Atraso no envio",
    delayUnitMinutes: "min",
    delayImmediateHint: "Digite 0 para enviar imediatamente. Você pode usar décimos de minuto.",
  },
  sections: {
    recipients: "Destinatários",
    attachments: "Anexos",
    subject: "Assunto",
    body: "Corpo da mensagem",
    customChecks: "Verificações personalizadas",
  },
  fields: {
    to: "Para",
    cc: "Cc",
    bcc: "Cco",
  },
  recipients: {
    externalBadge: "Externo",
    internalBadge: "Interno",
    confirmHint: "Confira cada destinatário.",
    none: "Sem destinatários",
  },
  attachments: {
    none: "Sem anexos",
    confirmHint: "Confira cada anexo.",
  },
  body: {
    confirm: "Revisei o corpo da mensagem",
    empty: "(Sem texto)",
  },
  subject: {
    empty: "(Sem assunto)",
    confirm: "Revisei o assunto",
    confirmEmpty: "Enviar sem assunto",
  },
  warnings: {
    emptySubject: "O assunto está em branco.",
    forgottenAttachment: "A mensagem menciona um anexo, mas nenhum arquivo foi anexado.",
    externalRecipients: count =>
      count === 1 ? `Há ${count} destinatário externo.` : `Há ${count} destinatários externos.`,
  },
  smartAlert: {
    prompt: "Esta mensagem precisa de revisão.",
    waiting: "O envio está em espera.",
    openReview: "Abrir revisão",
    showWaiting: "Ver status",
    action: (label, waiting) =>
      waiting
        ? `Selecione “${label}” para consultar o status do envio.`
        : `Selecione “${label}” para conferir cada item.`,
  },
  taskPane: {
    title: "Revisar antes de enviar",
    intro: "",
    confirm: "Enviar",
    holding: "Aguardando envio…",
    sending: "Enviando…",
    unconfirmed:
      "O Outlook não confirmou o envio. Confira os Itens Enviados e a Caixa de Saída antes de enviar novamente.",
    sendFailed: "Não foi possível enviar. Tente novamente.",
    changed:
      "O rascunho ou a lista de verificação mudou. Revise a mensagem de novo antes de enviar.",
    scheduled: "O envio está agendado. Volte ao Outlook para enviar a mensagem mais tarde.",
    loadFailed:
      "Não foi possível carregar o painel de revisão. Volte ao rascunho e confira a mensagem.",
  },
  firstRun: {
    title: "Boas-vindas ao Mail Lookout",
    valueProposition: "Identifique erros comuns antes de enviar um email.",
    recipientFeature:
      "Os destinatários externos são destacados para que você confira cada endereço.",
    contentFeature: "Confira os anexos, o assunto e o texto antes de enviar.",
    delayFeature: "Após a revisão, você pode cancelar o envio durante a contagem regressiva.",
    activationTitle: "Revisão automática ao enviar",
    activationBody:
      "O Mail Lookout usa LaunchEvents e Smart Alerts do Outlook. Quando você seleciona “Enviar”, o suplemento lê os destinatários, os metadados dos anexos, o assunto e o corpo do rascunho atual. Ele pode suspender o envio até você concluir a revisão.",
    activationLimit: "Mensagens com envio agendado não são revisadas.",
    privacySummary:
      "A revisão é feita no suplemento do Outlook. O conteúdo do rascunho não é enviado a um servidor separado do Mail Lookout.",
    legalLinksLabel: "Informações legais",
    privacyPolicy: "Política de privacidade",
    termsOfUse: "Termos de uso",
    start: "Começar",
    loading: "Carregando a revisão…",
  },
  waiting: {
    othersTitle: "Outras mensagens aguardando envio",
    settingsTitle: "Aguardando envio",
    empty: "Não há mensagens aguardando envio.",
    recipients: count => (count === 1 ? `${count} destinatário` : `${count} destinatários`),
    remaining: text => `Tempo restante de ${text}`,
    capReached: max =>
      `O limite de ${max} mensagens em espera foi atingido. Aguarde o envio de uma delas.`,
    retry: "Tentar novamente",
    keepOpen:
      "Mantenha este painel aberto. Se você o reabrir antes do fim da contagem, ela será retomada. Depois disso, selecione “Enviar” novamente.",
    unloadWarning:
      "Fechar o painel interrompe o envio. A contagem será retomada se você reabrir o painel antes do prazo. Deseja continuar?",
  },
  cancel: {
    notSent: "A mensagem não foi enviada. Volte ao rascunho para revisá-la.",
    returnLabel: "Voltar ao rascunho",
  },
  settings: {
    title: "Configurações",
    intro: "As configurações são salvas na sua caixa de correio do Outlook.",
    domainsLabel: "Domínios internos",
    domainsHint:
      "Um domínio por linha. Destinatários de outros domínios são considerados externos.",
    delayLabel: "Espera padrão",
    delayHint:
      "A contagem regressiva começa após a confirmação. Digite 0 para enviar imediatamente.",
    delayUnit: "min",
    checksLabel: "Verificações obrigatórias",
    checksHint:
      "Mesmo com a revisão de assunto desativada, é preciso confirmar um assunto em branco.",
    requireRecipients: "Confirmar cada destinatário",
    requireAttachments: "Confirmar cada anexo",
    requireSubject: "Sempre confirmar o assunto",
    requireBody: "Confirmar o corpo da mensagem",
    customChecksHint:
      "Uma verificação por linha. Todos os itens são obrigatórios para mensagens internas e externas.",
    customChecksExample:
      "Conferir a data de entrega\nVerificar quantidades e preços\nComparar o número do pedido",
    customChecksLimit: (count, length) =>
      `Use até ${count} itens de até ${length} caracteres cada.`,
    strictnessLabel: "Quando o envio for bloqueado",
    allowSendAnyway: "Oferecer “Enviar mesmo assim”",
    allowSendAnywayHint: "Ative para que o Outlook ofereça a opção de pular a revisão.",
    allowSendAnywayLimit:
      "Se o Mail Lookout não carregar, o Outlook poderá permitir o envio sem revisão, independentemente desta configuração.",
    save: "Salvar",
    saved: "Configurações salvas.",
    loadFailed:
      "O Outlook não conseguiu carregar as configurações. Reabra o painel para tentar novamente.",
    saveFailed: "O Outlook não conseguiu salvar as configurações. Tente novamente.",
    reset: "Restaurar padrões",
    invalid: "Confira os dados. Informe pelo menos um domínio interno.",
  },
}
