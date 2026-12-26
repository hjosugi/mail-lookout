import type { Messages } from "../types"

/** Japanese messages. */
export const ja: Messages = {
  dialog: {
    title: "送信前の確認",
    intro: "送信前に、宛先・添付・本文を確認してください。",
    sendNow: "今すぐ送信する",
    backToEdit: "編集に戻る",
    cancelSend: "キャンセル",
    sendingInSeconds: seconds => `${seconds}秒後に送信…`,
    delayLabel: "送信待ち時間",
    delayUnitMinutes: "分",
    delayImmediateHint: "0で即時送信。0.1分単位で入力できます。",
  },
  sections: {
    recipients: "宛先",
    attachments: "添付ファイル",
    subject: "件名",
    body: "本文",
    customChecks: "独自のチェック項目",
  },
  fields: {
    to: "To",
    cc: "CC",
    bcc: "BCC",
  },
  recipients: {
    externalBadge: "社外",
    internalBadge: "社内",
    confirmHint: "各宛先を確認してください。",
    none: "宛先がありません",
  },
  attachments: {
    none: "添付ファイルはありません",
    confirmHint: "各添付ファイルを確認してください。",
  },
  body: {
    confirm: "本文を確認しました",
    empty: "(本文がありません)",
  },
  subject: {
    empty: "(件名なし)",
    confirm: "件名を確認しました",
    confirmEmpty: "件名なしで送信する",
  },
  warnings: {
    emptySubject: "件名が空です。",
    forgottenAttachment: "本文に添付ファイルの記載がありますが、ファイルが添付されていません。",
    externalRecipients: count => `社外の宛先が${count}件あります。`,
  },
  smartAlert: {
    prompt: "内容の確認が必要です。",
    waiting: "送信待機中です。",
    openReview: "確認画面を開く",
    showWaiting: "待機画面を開く",
    action: (label, waiting) =>
      waiting
        ? `「${label}」を押して、送信状況を確認してください。`
        : `「${label}」を押して、各項目を確認してください。`,
  },
  taskPane: {
    title: "送信前の確認",
    intro: "",
    confirm: "送信する",
    holding: "送信待機中です…",
    sending: "送信しています…",
    unconfirmed:
      "送信結果を確認できませんでした。再送する前に送信済みアイテムと送信トレイを確認してください。",
    sendFailed: "送信できませんでした。もう一度お試しください。",
    changed: "下書きまたは確認項目が変更されました。送信前にもう一度確認してください。",
    scheduled: "予約送信が設定されています。Outlook に戻って予約してください。",
    loadFailed: "確認画面を読み込めませんでした。下書きに戻って内容を確認してください。",
  },
  firstRun: {
    title: "Mail Lookoutへようこそ",
    valueProposition: "送信前にありがちなメールのミスを、下書きのうちに見つけます。",
    recipientFeature: "社外の宛先を強調し、宛先ごとの確認を求めます。",
    contentFeature: "添付ファイル、件名、本文を送信前に確認できます。",
    delayFeature: "確認後にキャンセル可能な送信待ち時間を設けます。",
    activationTitle: "送信時に自動で確認",
    activationBody:
      "Mail LookoutはOutlookのLaunchEventsとSmart Alertsを使用します。送信ボタンを押したときに自動起動し、編集中のメールの宛先、添付情報、件名、本文を読み取り、確認が終わるまで送信を止めることがあります。",
    activationLimit: "予約送信／後で送信するメールは確認対象外です。",
    privacySummary:
      "確認処理はOutlookアドイン内で行われます。下書き内容をMail Lookout専用サーバーへ送信しません。",
    legalLinksLabel: "法的情報",
    privacyPolicy: "プライバシーポリシー",
    termsOfUse: "利用規約",
    start: "利用を開始する",
    loading: "確認画面を読み込んでいます…",
  },
  waiting: {
    othersTitle: "他に送信待機中",
    settingsTitle: "送信待機中のメール",
    empty: "送信待機中のメールはありません。",
    recipients: count => `宛先${count}件`,
    remaining: text => `残り${text}`,
    capReached: max => `送信待機が上限（${max}件）に達しました。1件送信されるまでお待ちください。`,
    retry: "再試行",
    keepOpen:
      "この画面を開いたままにしてください。待機時間内に開き直すと送信待機を再開します。時間を過ぎた場合はもう一度「送信する」を押してください。",
    unloadWarning:
      "画面を閉じると送信を中断します。待機時間内に開き直すと送信待機を再開します。閉じますか？",
  },
  cancel: {
    notSent: "メールは送信していません。下書きに戻って内容を確認してください。",
    returnLabel: "下書きに戻る",
  },
  settings: {
    title: "設定",
    intro: "設定は Outlook のメールボックスに保存されます。",
    domainsLabel: "社内ドメイン",
    domainsHint: "1行に1つ。ここに無いドメインの宛先は「社外」として扱います。",
    delayLabel: "デフォルトの送信待ち時間",
    delayHint: "確認後に送信するまでの時間です。0を入力するとすぐに送信します。",
    delayUnit: "分",
    checksLabel: "必須のチェック項目",
    checksHint: "件名の確認をオフにしても、空欄のときは確認が必要です。",
    requireRecipients: "宛先を1件ずつ確認する",
    requireAttachments: "添付ファイルを1件ずつ確認する",
    requireSubject: "件名を毎回確認する",
    requireBody: "本文を確認する",
    customChecksHint:
      "1行に1項目ずつ入力します。社内・社外どちらの宛先でも、すべての項目の確認が必要です。",
    customChecksExample: "納品日を確認した\n数量と単価を確認した\n注文番号を照合した",
    customChecksLimit: (count, length) =>
      `1項目${length}文字以内で、最大${count}項目まで入力できます。`,
    strictnessLabel: "送信が中止されたとき",
    allowSendAnyway: "「とにかく送信」を出す",
    allowSendAnywayHint: "オンにすると、確認を省略して送信できる選択肢が表示されます。",
    allowSendAnywayLimit:
      "アドインを読み込めない場合、この設定にかかわらず Outlook が確認なしの送信を許可することがあります。",
    save: "保存",
    saved: "保存しました。",
    loadFailed: "設定を読み込めませんでした。設定画面を開き直してください。",
    saveFailed: "Outlook に設定を保存できませんでした。もう一度お試しください。",
    reset: "既定に戻す",
    invalid: "入力を確認してください（社内ドメインは1つ以上必要です）。",
  },
}
