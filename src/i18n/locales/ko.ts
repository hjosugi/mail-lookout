import type { Messages } from "../types"

export const ko: Messages = {
  dialog: {
    title: "보내기 전 확인",
    intro: "보내기 전에 받는 사람, 첨부 파일, 본문을 확인하세요.",
    sendNow: "지금 보내기",
    backToEdit: "초안으로 돌아가기",
    cancelSend: "취소",
    sendingInSeconds: seconds => `${seconds}초 후에 보냅니다…`,
    delayLabel: "보내기 지연",
    delayUnitMinutes: "분",
    delayImmediateHint: "0을 입력하면 바로 보냅니다. 0.1분 단위로 입력할 수 있습니다.",
  },
  sections: {
    recipients: "받는 사람",
    attachments: "첨부 파일",
    subject: "제목",
    body: "본문",
    customChecks: "사용자 지정 확인 항목",
  },
  fields: {
    to: "받는 사람",
    cc: "참조",
    bcc: "숨은 참조",
  },
  recipients: {
    externalBadge: "외부",
    internalBadge: "내부",
    confirmHint: "받는 사람을 한 명씩 확인하세요.",
    none: "받는 사람 없음",
  },
  attachments: {
    none: "첨부 파일 없음",
    confirmHint: "첨부 파일을 하나씩 확인하세요.",
  },
  body: {
    confirm: "본문을 확인했습니다",
    empty: "(본문 없음)",
  },
  subject: {
    empty: "(제목 없음)",
    confirm: "제목을 확인했습니다",
    confirmEmpty: "제목 없이 보내기",
  },
  warnings: {
    emptySubject: "제목이 비어 있습니다.",
    forgottenAttachment: "메일에서 첨부 파일을 언급했지만 첨부된 파일이 없습니다.",
    externalRecipients: count => `외부 수신자가 ${count}명 있습니다.`,
  },
  smartAlert: {
    prompt: "메일을 확인해 주세요.",
    waiting: "보내기를 보류했습니다.",
    openReview: "확인 목록 열기",
    showWaiting: "상태 보기",
    action: (label, waiting) =>
      waiting
        ? `‘${label}’를 선택해 보내기 상태를 확인하세요.`
        : `‘${label}’를 선택해 각 항목을 확인하세요.`,
  },
  taskPane: {
    title: "보내기 전 확인",
    intro: "",
    confirm: "보내기",
    holding: "보내기 대기 중…",
    sending: "보내는 중…",
    unconfirmed:
      "Outlook에서 전송 결과를 확인하지 못했습니다. 다시 보내기 전에 보낸 편지함과 보낼 편지함을 확인하세요.",
    sendFailed: "보내지 못했습니다. 다시 시도하세요.",
    changed: "초안이나 확인 목록이 변경되었습니다. 보내기 전에 다시 확인하세요.",
    scheduled: "예약된 메일입니다. Outlook으로 돌아가 예약 전송하세요.",
    loadFailed: "확인 창을 불러오지 못했습니다. 초안으로 돌아가 확인하세요.",
  },
  firstRun: {
    title: "Mail Lookout 시작하기",
    valueProposition: "메일을 보내기 전에 자주 하는 실수를 발견하고 수정하세요.",
    recipientFeature: "외부 수신자를 표시하고 각 주소를 확인하도록 안내합니다.",
    contentFeature: "보내기 전에 첨부 파일, 제목, 본문을 확인합니다.",
    delayFeature: "확인이 끝나면 카운트다운이 시작되며 그동안 보내기를 취소할 수 있습니다.",
    activationTitle: "보낼 때 자동 확인",
    activationBody:
      "Mail Lookout은 Outlook의 LaunchEvents와 Smart Alerts를 사용합니다. 보내기를 선택하면 자동으로 현재 초안의 받는 사람, 첨부 파일 정보, 제목, 본문을 읽고 확인이 끝날 때까지 보내기를 보류할 수 있습니다.",
    activationLimit: "예약 전송 메일은 확인하지 않습니다.",
    privacySummary:
      "확인은 Outlook 추가 기능 안에서 처리됩니다. 초안 내용을 별도의 Mail Lookout 서버로 전송하지 않습니다.",
    legalLinksLabel: "법적 정보",
    privacyPolicy: "개인정보처리방침",
    termsOfUse: "이용 약관",
    start: "시작하기",
    loading: "확인 목록을 불러오는 중…",
  },
  waiting: {
    othersTitle: "보내기 대기 중인 다른 메일",
    settingsTitle: "보내기 대기 중",
    empty: "보내기 대기 중인 메일이 없습니다.",
    recipients: count => `받는 사람 ${count}명`,
    remaining: text => `${text} 남음`,
    capReached: max =>
      `대기 한도(${max}건)에 도달했습니다. 메일이 하나 이상 전송될 때까지 기다리세요.`,
    retry: "다시 시도",
    keepOpen:
      "이 창을 열어 두세요. 카운트다운이 끝나기 전에 다시 열면 이어서 진행됩니다. 시간이 지나면 보내기를 다시 선택하세요.",
    unloadWarning:
      "이 창을 닫으면 보내기가 중지됩니다. 기한 전에 다시 열면 카운트다운이 재개됩니다. 계속하시겠습니까?",
  },
  cancel: {
    notSent: "메일을 보내지 않았습니다. 초안으로 돌아가 확인하세요.",
    returnLabel: "초안으로 돌아가기",
  },
  settings: {
    title: "설정",
    intro: "설정은 Outlook 사서함에 저장됩니다.",
    domainsLabel: "내부 도메인",
    domainsHint: "한 줄에 하나씩 입력하세요. 다른 도메인의 수신자는 외부 수신자로 분류됩니다.",
    delayLabel: "기본 대기 시간",
    delayHint: "확인을 마치면 카운트다운이 시작됩니다. 0을 입력하면 바로 보냅니다.",
    delayUnit: "분",
    checksLabel: "필수 확인 항목",
    checksHint: "제목 확인을 꺼도 빈 제목으로 보내려면 확인이 필요합니다.",
    requireRecipients: "받는 사람을 한 명씩 확인",
    requireAttachments: "첨부 파일을 하나씩 확인",
    requireSubject: "항상 제목 확인",
    requireBody: "본문 확인",
    customChecksHint:
      "한 줄에 한 항목씩 입력하세요. 내부 및 외부 메일 모두 모든 항목을 확인해야 합니다.",
    customChecksExample: "납품일 확인\n수량과 단가 확인\n주문 번호 대조",
    customChecksLimit: (count, length) =>
      `최대 ${count}개 항목을 입력할 수 있으며 각 항목은 ${length}자 이내여야 합니다.`,
    strictnessLabel: "보내기가 차단된 경우",
    allowSendAnyway: "‘그래도 보내기’ 표시",
    allowSendAnywayHint: "켜면 Outlook에서 확인을 건너뛰는 옵션을 제공합니다.",
    allowSendAnywayLimit:
      "이 설정과 관계없이 Mail Lookout을 불러올 수 없으면 Outlook이 확인 없이 보내도록 허용할 수 있습니다.",
    save: "저장",
    saved: "저장했습니다.",
    loadFailed: "Outlook에서 설정을 불러오지 못했습니다. 설정을 다시 여세요.",
    saveFailed: "Outlook에서 설정을 저장하지 못했습니다. 다시 시도하세요.",
    reset: "기본값 복원",
    invalid: "입력값을 확인하세요. 내부 도메인이 하나 이상 필요합니다.",
  },
}
