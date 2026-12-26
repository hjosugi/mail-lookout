import { getMessages, type LocaleTag } from "../i18n/catalog"

// Only the simulator shell belongs here. Its review controls use the actual
// add-in catalog so we can exercise every language without an Outlook account.
type SimulatorLabels = {
  readonly name: string
  readonly emulator: string
  readonly review: string
  readonly scenario: string
  readonly language: string
  readonly hint: string
  readonly result: string
  readonly ready: string
  readonly reviewing: string
  readonly draft: string
  readonly sent: string
  readonly backToReview: string
  readonly scenarios: Record<
    | "multiple-recipients"
    | "external-attachment"
    | "forgotten-attachment"
    | "internal-clean"
    | "empty-draft",
    string
  >
}

export const simulatorLabels = {
  en: {
    name: "English",
    emulator: "Local emulator",
    review: "Review send",
    scenario: "Scenario",
    language: "Language",
    hint: "Recipients can be entered as addresses or Name <email>. Separate them with commas, semicolons or line breaks.",
    result: "Result",
    ready: "Ready.",
    reviewing: "Reviewing draft.",
    draft: "Current draft",
    sent: "Sent.",
    backToReview: "Back to review",
    scenarios: {
      "multiple-recipients": "Multiple recipients (To/Cc/Bcc)",
      "external-attachment": "External recipient with attachment",
      "forgotten-attachment": "Forgotten attachment warning",
      "internal-clean": "Internal message",
      "empty-draft": "Empty draft",
    },
  },
  ja: {
    name: "日本語",
    emulator: "ローカルエミュレーター",
    review: "送信前の確認",
    scenario: "シナリオ",
    language: "言語",
    hint: "宛先はアドレスまたは「名前 <メールアドレス>」の形式で、改行、カンマ、セミコロンで区切ります。",
    result: "結果",
    ready: "準備完了。",
    reviewing: "確認中です。",
    draft: "現在の下書き",
    sent: "送信しました。",
    backToReview: "確認に戻る",
    scenarios: {
      "multiple-recipients": "複数の宛先（To・Cc・Bcc）",
      "external-attachment": "社外宛てに添付あり",
      "forgotten-attachment": "添付忘れの警告",
      "internal-clean": "社内メール",
      "empty-draft": "空の下書き",
    },
  },
  "zh-Hans": {
    name: "简体中文",
    emulator: "本地模拟器",
    review: "发送前检查",
    scenario: "场景",
    language: "语言",
    hint: "输入邮件地址或“姓名 <邮件地址>”。多个收件人之间用换行、逗号或分号分隔。",
    result: "结果",
    ready: "准备就绪。",
    reviewing: "正在检查草稿。",
    draft: "当前草稿",
    sent: "已发送。",
    backToReview: "返回检查清单",
    scenarios: {
      "multiple-recipients": "多个收件人（收件人、抄送、密送）",
      "external-attachment": "带附件的外部邮件",
      "forgotten-attachment": "忘记添加附件的警告",
      "internal-clean": "内部邮件",
      "empty-draft": "空白草稿",
    },
  },
  "zh-Hant": {
    name: "繁體中文",
    emulator: "本機模擬器",
    review: "傳送前檢查",
    scenario: "情境",
    language: "語言",
    hint: "輸入電子郵件地址或「姓名 <電子郵件地址>」。多個收件者以換行、逗號或分號分隔。",
    result: "結果",
    ready: "已就緒。",
    reviewing: "正在檢查草稿。",
    draft: "目前的草稿",
    sent: "已傳送。",
    backToReview: "返回檢查清單",
    scenarios: {
      "multiple-recipients": "多位收件者（收件者、副本、密件副本）",
      "external-attachment": "附有檔案的外部郵件",
      "forgotten-attachment": "忘記附加檔案的警告",
      "internal-clean": "內部郵件",
      "empty-draft": "空白草稿",
    },
  },
  ko: {
    name: "한국어",
    emulator: "로컬 에뮬레이터",
    review: "보내기 전 확인",
    scenario: "시나리오",
    language: "언어",
    hint: "주소 또는 이름 <이메일 주소> 형식으로 입력하고 줄 바꿈, 쉼표 또는 세미콜론으로 구분하세요.",
    result: "결과",
    ready: "준비되었습니다.",
    reviewing: "초안을 확인하는 중입니다.",
    draft: "현재 초안",
    sent: "전송했습니다.",
    backToReview: "확인 목록으로 돌아가기",
    scenarios: {
      "multiple-recipients": "여러 수신자(받는 사람, 참조, 숨은 참조)",
      "external-attachment": "첨부 파일이 있는 외부 메일",
      "forgotten-attachment": "첨부 파일 누락 경고",
      "internal-clean": "내부 메일",
      "empty-draft": "빈 초안",
    },
  },
  de: {
    name: "Deutsch",
    emulator: "Lokaler Emulator",
    review: "Versand prüfen",
    scenario: "Szenario",
    language: "Sprache",
    hint: "Geben Sie Adressen oder Name <E-Mail> ein. Trennen Sie Einträge mit Zeilenumbrüchen, Kommas oder Semikolons.",
    result: "Ergebnis",
    ready: "Bereit.",
    reviewing: "Entwurf wird geprüft.",
    draft: "Aktueller Entwurf",
    sent: "Gesendet.",
    backToReview: "Zurück zur Prüfung",
    scenarios: {
      "multiple-recipients": "Mehrere Empfänger (An/Cc/Bcc)",
      "external-attachment": "Externer Empfänger mit Anlage",
      "forgotten-attachment": "Warnung bei fehlender Anlage",
      "internal-clean": "Interne Nachricht",
      "empty-draft": "Leerer Entwurf",
    },
  },
  es: {
    name: "Español",
    emulator: "Emulador local",
    review: "Revisar envío",
    scenario: "Escenario",
    language: "Idioma",
    hint: "Escribe la dirección o el nombre <correo>. Separa los destinatarios por líneas, comas o punto y coma.",
    result: "Resultado",
    ready: "Listo.",
    reviewing: "Revisando borrador.",
    draft: "Borrador actual",
    sent: "Enviado.",
    backToReview: "Volver a la revisión",
    scenarios: {
      "multiple-recipients": "Varios destinatarios (Para/Cc/Cco)",
      "external-attachment": "Destinatario externo con adjunto",
      "forgotten-attachment": "Aviso de adjunto olvidado",
      "internal-clean": "Mensaje interno",
      "empty-draft": "Borrador vacío",
    },
  },
  fr: {
    name: "Français",
    emulator: "Émulateur local",
    review: "Vérifier l’envoi",
    scenario: "Scénario",
    language: "Langue",
    hint: "Saisissez une adresse ou Nom <adresse>. Séparez les entrées par un saut de ligne, une virgule ou un point-virgule.",
    result: "Résultat",
    ready: "Prêt.",
    reviewing: "Vérification du brouillon.",
    draft: "Brouillon actuel",
    sent: "Envoyé.",
    backToReview: "Retour à la vérification",
    scenarios: {
      "multiple-recipients": "Plusieurs destinataires (À/Cc/Cci)",
      "external-attachment": "Destinataire externe avec pièce jointe",
      "forgotten-attachment": "Alerte de pièce jointe oubliée",
      "internal-clean": "Message interne",
      "empty-draft": "Brouillon vide",
    },
  },
  "pt-BR": {
    name: "Português (Brasil)",
    emulator: "Emulador local",
    review: "Revisar envio",
    scenario: "Cenário",
    language: "Idioma",
    hint: "Digite o endereço ou Nome <email>. Separe os destinatários com quebras de linha, vírgulas ou ponto e vírgula.",
    result: "Resultado",
    ready: "Tudo pronto.",
    reviewing: "Revisando rascunho.",
    draft: "Rascunho atual",
    sent: "Enviado.",
    backToReview: "Voltar à revisão",
    scenarios: {
      "multiple-recipients": "Vários destinatários (Para/Cc/Cco)",
      "external-attachment": "Destinatário externo com anexo",
      "forgotten-attachment": "Aviso de anexo esquecido",
      "internal-clean": "Mensagem interna",
      "empty-draft": "Rascunho vazio",
    },
  },
} satisfies Record<LocaleTag, SimulatorLabels>

export type ScenarioId = keyof SimulatorLabels["scenarios"]

export function getEmulatorMessages(locale: LocaleTag) {
  const labels = simulatorLabels[locale]
  const messages = getMessages(locale)
  return {
    status: { ready: labels.ready, reviewing: labels.reviewing },
    draft: {
      label: labels.draft,
      noSubject: messages.subject.empty,
      summary: (recipients: number, attachments: number) =>
        `${messages.sections.recipients} ${recipients} · ${messages.sections.attachments} ${attachments}`,
    },
    mini: {
      holding: (remaining: string) => `${messages.taskPane.holding} ${remaining}`,
      sent: labels.sent,
      cancel: messages.dialog.cancelSend,
      backToReview: labels.backToReview,
    },
  }
}
