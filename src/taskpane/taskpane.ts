/// <reference types="office-js" />

/**
 * The review task pane.
 *
 * Smart Alerts blocks the send and opens this pane. The whole flow lives
 * here: the user works through the checklist, confirms, the pane runs the
 * send-delay countdown, and at zero it sends the message with
 * item.sendAsync — no second manual Send. Ticked boxes and the countdown
 * deadline are persisted, so closing and reopening the pane resumes.
 *
 * Several messages can wait at once (one per compose window). A banner at
 * the top shows the other messages that are counting down, and the
 * countdown will not start past MAX_PENDING_REVIEWS to keep that bounded.
 */

import "../dialog/dialog.css"

import { defaultConfig } from "../config/defaults"
import { loadConfig } from "../office/userSettings"
import { hasScheduledDelivery } from "../office/scheduledDelivery"
import { buildReviewModel, canSend, initialReviewState, withIndex } from "../domain/review"
import type { ReviewModel, ReviewState } from "../domain/review"
import { getMessages, resolveLocale } from "../i18n/catalog"
import { formatRemaining } from "../i18n/duration"
import type { LocaleTag } from "../i18n/catalog"
import { renderDialog } from "../dialog/render"
import type { DialogCallbacks, DialogHandle } from "../dialog/render"
import { taskPaneMessages, taskPaneRenderOptions } from "../dialog/taskPaneView"
import { collectSnapshot } from "../office/collect"
import {
  MAX_PENDING_REVIEWS,
  clearProgress,
  listWaiting,
  loadProgress,
  saveProgress,
} from "../office/reviewProgress"
import {
  consumeConfirmation,
  rememberConfirmation,
  snapshotFingerprint,
} from "../office/smartAlert"
import { completeFirstRun, isFirstRunComplete } from "../office/firstRun"
import { buildFirstRunView } from "./firstRunView"

interface MiniAction {
  readonly label: string
  readonly kind: "primary" | "secondary" | "danger"
  readonly onClick: () => void
}

/** Build the compact countdown view: a status line, optional note, and buttons. */
function buildMini(statusText: string, actions: readonly MiniAction[], note?: string): HTMLElement {
  const wrap = document.createElement("div")
  wrap.className = "so-mini"
  const status = document.createElement("p")
  status.className = "so-taskpane-status"
  status.setAttribute("role", "status")
  status.textContent = statusText
  wrap.append(status)
  if (note) {
    const noteEl = document.createElement("p")
    noteEl.className = "so-mini-note"
    noteEl.textContent = note
    wrap.append(noteEl)
  }
  if (actions.length > 0) {
    const row = document.createElement("div")
    row.className = "so-mini-actions"
    for (const action of actions) {
      const button = document.createElement("button")
      button.type = "button"
      button.className = `so-button so-button-${action.kind}`
      button.textContent = action.label
      button.addEventListener("click", action.onClick)
      row.append(button)
    }
    wrap.append(row)
  }
  return wrap
}

function showError(locale: LocaleTag, root: HTMLElement): void {
  const messages = getMessages(locale)
  root.classList.remove("loading")
  root.replaceChildren(buildMini(messages.taskPane.loadFailed, []))
}

function start(
  model: ReviewModel,
  fingerprint: string,
  locale: LocaleTag,
  root: HTMLElement,
): void {
  const baseMessages = getMessages(locale)
  const messages = taskPaneMessages(baseMessages)
  const display = { subject: model.subject, recipientCount: model.recipients.length }

  // The banner (other waiting messages) sits above the swappable view.
  const banner = document.createElement("div")
  banner.className = "so-waiting"
  const view = document.createElement("div")

  const restored = loadProgress(model, fingerprint)
  let state: ReviewState = restored?.state ?? initialReviewState(model)
  let deadline: number | null = restored?.deadline ?? null
  let delaySeconds = restored?.delaySeconds ?? model.sendDelaySeconds
  let timer: number | null = null
  let handle: DialogHandle | null = null

  const stopTimer = (): void => {
    if (timer !== null) {
      window.clearInterval(timer)
      timer = null
    }
  }

  const persist = (): void => {
    saveProgress(fingerprint, { state, deadline, delaySeconds }, display)
  }

  const remaining = (): number =>
    deadline === null ? 0 : Math.max(0, Math.ceil((deadline - Date.now()) / 1000))

  // The banner only appears while THIS pane is itself waiting (counting
  // down). On the review/edit screen it's hidden — the focus there is the
  // message being checked, not the others in flight.
  let bannerWaiting = false

  // Refresh the "other messages waiting" banner. The current message is
  // excluded — its own countdown shows in the main view, not here.
  const refreshBanner = (): void => {
    const others = bannerWaiting
      ? listWaiting().filter(item => item.fingerprint !== fingerprint)
      : []
    if (others.length === 0) {
      banner.hidden = true
      banner.replaceChildren()
      return
    }
    banner.hidden = false
    const heading = document.createElement("p")
    heading.className = "so-waiting-title"
    heading.textContent = `${messages.waiting.othersTitle} (${others.length})`
    const list = document.createElement("ul")
    list.className = "so-waiting-list"
    for (const item of others) {
      const row = document.createElement("li")
      row.className = "so-waiting-item"
      const name = document.createElement("span")
      name.className = "so-waiting-subject"
      name.textContent = item.subject.trim() || messages.subject.empty
      const meta = document.createElement("span")
      meta.className = "so-waiting-meta"
      const secs = Math.max(0, Math.ceil((item.deadline - Date.now()) / 1000))
      meta.textContent = `${messages.waiting.recipients(item.recipientCount)} · ${messages.waiting.remaining(formatRemaining(secs, locale))}`
      row.append(name, meta)
      list.append(row)
    }
    banner.replaceChildren(heading, list)
  }

  const sendFailed = (): void => {
    // A rejected send may never re-fire OnMessageSend. Revoke its unused
    // approval before allowing a retry, keeping only the user's ticks.
    consumeConfirmation(fingerprint)
    persist()
    view.replaceChildren(
      buildMini(baseMessages.taskPane.sendFailed, [
        {
          label: messages.waiting.retry,
          kind: "primary",
          onClick: () => startCountdown(delaySeconds),
        },
        { label: messages.dialog.backToEdit, kind: "secondary", onClick: backToReview },
      ]),
    )
  }

  const requireFreshReview = (reason: string): void => {
    view.replaceChildren(
      buildMini(reason, [
        {
          label: messages.smartAlert.openReview,
          kind: "primary",
          onClick: () => window.location.reload(),
        },
      ]),
    )
  }

  // Re-read just before calling sendAsync. Edits during review or during a
  // countdown must never cause a different message to be submitted.
  const confirmAndSend = async (): Promise<void> => {
    stopTimer()
    bannerWaiting = false
    refreshBanner()
    const expectedDeadline = deadline
    deadline = null
    view.replaceChildren(buildMini(baseMessages.taskPane.sending, []))
    let pending: number | undefined
    try {
      const item = Office.context.mailbox.item as Office.MessageCompose
      const [snapshot, scheduled] = await Promise.all([
        collectSnapshot(item),
        hasScheduledDelivery(item),
      ])
      if (scheduled) {
        clearProgress(fingerprint)
        view.replaceChildren(buildMini(messages.taskPane.scheduled, []))
        return
      }
      const current = buildReviewModel(snapshot, loadConfig())
      if (snapshotFingerprint(snapshot, current) !== fingerprint || !canSend(current, state)) {
        clearProgress(fingerprint)
        requireFreshReview(messages.taskPane.changed)
        return
      }
      // Another pane may have cancelled or already submitted this countdown.
      if (
        expectedDeadline !== null &&
        !listWaiting().some(
          entry => entry.fingerprint === fingerprint && entry.deadline === expectedDeadline,
        )
      ) {
        requireFreshReview(messages.cancel.notSent)
        return
      }
      // Outlook may tear down the pane immediately after sendAsync.
      if (!rememberConfirmation(fingerprint)) {
        sendFailed()
        return
      }
      clearProgress(fingerprint)
      // A missing callback is an unknown outcome. Don't invite a duplicate
      // send. The pane may already have closed by the time Outlook accepts it.
      pending = window.setTimeout(() => {
        pending = undefined
        consumeConfirmation(fingerprint)
        view.replaceChildren(buildMini(messages.taskPane.unconfirmed, []))
      }, 15_000)
      item.sendAsync({}, result => {
        if (pending === undefined) {
          return
        }
        window.clearTimeout(pending)
        pending = undefined
        if (result.status !== Office.AsyncResultStatus.Succeeded) {
          sendFailed()
        }
      })
    } catch {
      // This includes API permission failures and synchronous send errors.
      window.clearTimeout(pending)
      pending = undefined
      sendFailed()
    }
  }

  const showHolding = (): void => {
    const text = `${messages.taskPane.holding} ${formatRemaining(remaining(), locale)}`
    // Keep the same Cancel button under the pointer and keyboard focus.
    if (bannerWaiting) {
      const status = view.querySelector(".so-taskpane-status")
      if (status) {
        status.textContent = text
        return
      }
    }
    bannerWaiting = true
    refreshBanner()
    view.replaceChildren(
      buildMini(
        text,
        [
          { label: messages.dialog.cancelSend, kind: "danger", onClick: cancelAll },
          { label: messages.dialog.backToEdit, kind: "secondary", onClick: backToReview },
        ],
        messages.waiting.keepOpen,
      ),
    )
  }

  // The send-wait cap is full: don't start another countdown. Let the user
  // retry (a slot may have freed) or step back to the checklist.
  const showCapReached = (): void => {
    bannerWaiting = false
    refreshBanner()
    view.replaceChildren(
      buildMini(messages.waiting.capReached(MAX_PENDING_REVIEWS), [
        {
          label: messages.waiting.retry,
          kind: "primary",
          onClick: () => startCountdown(delaySeconds),
        },
        { label: messages.dialog.backToEdit, kind: "secondary", onClick: backToReview },
      ]),
    )
  }

  const tick = (): void => {
    if (deadline === null) {
      return
    }
    if (remaining() <= 0) {
      void confirmAndSend()
    } else {
      showHolding()
    }
  }

  const runCountdown = (): void => {
    stopTimer()
    tick()
    if (deadline !== null) {
      timer = window.setInterval(tick, 1000)
    }
  }

  function startCountdown(seconds: number): void {
    if (seconds <= 0) {
      void confirmAndSend()
      return
    }
    const waiting = listWaiting()
    const alreadyWaiting = waiting.some(item => item.fingerprint === fingerprint)
    if (!alreadyWaiting && waiting.length >= MAX_PENDING_REVIEWS) {
      showCapReached()
      return
    }
    deadline = Date.now() + seconds * 1000
    persist()
    runCountdown()
  }

  // Abandon the review entirely: clear progress and start fresh.
  function cancelAll(): void {
    stopTimer()
    deadline = null
    clearProgress(fingerprint)
    state = initialReviewState(model)
    renderReview()
  }

  // Stop the countdown and return to the checklist, keeping the ticks.
  function backToReview(): void {
    stopTimer()
    deadline = null
    persist()
    renderReview()
  }

  function renderReview(): void {
    bannerWaiting = false
    refreshBanner()
    const callbacks: DialogCallbacks = {
      onRecipientToggle(index, checked) {
        state = {
          ...state,
          confirmedRecipients: withIndex(state.confirmedRecipients, index, checked),
        }
        persist()
        handle?.setSendEnabled(canSend(model, state))
      },
      onAttachmentToggle(index, checked) {
        state = {
          ...state,
          confirmedAttachments: withIndex(state.confirmedAttachments, index, checked),
        }
        persist()
        handle?.setSendEnabled(canSend(model, state))
      },
      onSubjectToggle(checked) {
        state = { ...state, subjectConfirmed: checked }
        persist()
        handle?.setSendEnabled(canSend(model, state))
      },
      onBodyToggle(checked) {
        state = { ...state, bodyConfirmed: checked }
        persist()
        handle?.setSendEnabled(canSend(model, state))
      },
      onCustomToggle(index, checked) {
        state = {
          ...state,
          confirmedCustomChecks: withIndex(state.confirmedCustomChecks, index, checked),
        }
        persist()
        handle?.setSendEnabled(canSend(model, state))
      },
      onDelayChange(seconds) {
        delaySeconds = seconds
        persist()
      },
      onSend() {
        startCountdown(delaySeconds)
      },
      onCancelSend: cancelAll,
      onBack: cancelAll,
    }
    handle = renderDialog({ ...model, sendDelaySeconds: delaySeconds }, messages, callbacks, {
      ...taskPaneRenderOptions,
      initialState: state,
    })
    view.replaceChildren(handle.element)
    handle.setSendEnabled(canSend(model, state))
  }

  // While a countdown is running the send happens here, in this runtime.
  // Refreshing or closing the pane tears it down and the send never fires,
  // so warn before the user leaves. (Browsers show their own generic text;
  // the same warning is also printed under the countdown.)
  window.addEventListener("beforeunload", event => {
    if (deadline !== null) {
      event.preventDefault()
      event.returnValue = baseMessages.waiting.unloadWarning
      return baseMessages.waiting.unloadWarning
    }
    return undefined
  })

  root.classList.remove("loading")
  root.replaceChildren(banner, view)
  refreshBanner()
  window.setInterval(refreshBanner, 1000)
  if (deadline !== null) {
    // A countdown was running when the pane last closed; resume it.
    runCountdown()
  } else {
    renderReview()
  }
}

void Office.onReady(() => {
  const locale = resolveLocale(Office.context.displayLanguage, defaultConfig.fallbackLocale)
  document.documentElement.lang = locale
  const messages = getMessages(locale)
  document.title = `Mail Lookout — ${messages.taskPane.title}`
  const root = document.getElementById("root")
  if (!root) {
    return
  }

  const openReview = async (): Promise<void> => {
    root.classList.add("loading")
    root.textContent = messages.firstRun.loading
    try {
      const item = Office.context.mailbox.item as Office.MessageCompose
      const snapshot = await collectSnapshot(item)
      const model = buildReviewModel(snapshot, loadConfig())
      start(model, snapshotFingerprint(snapshot, model), locale, root)
    } catch (error) {
      console.error("mail-lookout: failed to open review task pane", error)
      showError(locale, root)
    }
  }

  if (isFirstRunComplete()) {
    void openReview()
    return
  }

  root.classList.remove("loading")
  root.replaceChildren(
    buildFirstRunView(messages, () => {
      completeFirstRun()
      void openReview()
    }),
  )
})
