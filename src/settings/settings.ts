/// <reference types="office-js" />

/**
 * The Settings task pane.
 *
 * Lets the user edit the per-user settings — the internal domains, the
 * default send-delay, which checks the review requires, and whether a
 * blocked send offers "Send Anyway" — and saves them to Outlook roaming
 * settings, where the send handler and review pane read them.
 */

import "../dialog/dialog.css"

import { defaultConfig } from "../config/defaults"
import {
  MAX_CUSTOM_CHECK_LENGTH,
  MAX_CUSTOM_CHECKS,
  parseCustomChecks,
} from "../config/customChecks"
import { currentSettings, saveSettings, clearSettings } from "../office/userSettings"
import { listWaiting } from "../office/reviewProgress"
import { getMessages, resolveLocale } from "../i18n/catalog"
import { formatRemaining } from "../i18n/duration"
import type { LocaleTag } from "../i18n/catalog"
import type { Messages } from "../i18n/types"
import { delayMinutesToSeconds, secondsToDelayMinutes } from "../config/delayMinutes"
import { completeFirstRun, isFirstRunComplete } from "../office/firstRun"
import { buildFirstRunView } from "../taskpane/firstRunView"

/** Domains may be entered one per line or separated by commas/semicolons. */
const DOMAIN_SEPARATORS = /[\n,;]+/

/** Build the live "waiting to send" list, or an empty-state line. */
function buildWaitingSection(
  messages: Messages,
  locale: LocaleTag,
): { element: HTMLElement; refresh: () => void } {
  const section = el("div", "so-set-waiting")
  const refresh = (): void => {
    const items = listWaiting()
    const heading = el("p", "so-waiting-title", messages.waiting.settingsTitle)
    if (items.length === 0) {
      section.replaceChildren(heading, el("p", "so-set-hint", messages.waiting.empty))
      return
    }
    const list = el("ul", "so-waiting-list")
    for (const item of items) {
      const row = el("li", "so-waiting-item")
      row.append(
        el("span", "so-waiting-subject", item.subject.trim() || messages.subject.empty),
        el(
          "span",
          "so-waiting-meta",
          `${messages.waiting.recipients(item.recipientCount)} · ${messages.waiting.remaining(
            formatRemaining(Math.max(0, Math.ceil((item.deadline - Date.now()) / 1000)), locale),
          )}`,
        ),
      )
      list.append(row)
    }
    section.replaceChildren(heading, list)
  }
  refresh()
  return { element: section, refresh }
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (className) {
    node.className = className
  }
  if (text !== undefined) {
    node.textContent = text
  }
  return node
}

function field(labelText: string, input: HTMLElement, hintText: string): HTMLElement {
  const wrap = el("label", "so-set-field")
  wrap.append(el("span", "so-set-label", labelText), input, el("span", "so-set-hint", hintText))
  return wrap
}

/** A checkbox with its label, and the input so callers can read it back. */
function toggle(labelText: string): { row: HTMLElement; input: HTMLInputElement } {
  const row = el("label", "so-set-toggle")
  const input = el("input")
  input.type = "checkbox"
  row.append(input, el("span", "so-set-toggle-label", labelText))
  return { row, input }
}

/** A titled group of checkboxes with one hint line under it. */
function group(labelText: string, rows: readonly HTMLElement[], ...hints: string[]): HTMLElement {
  const wrap = el("div", "so-set-field")
  wrap.append(el("span", "so-set-label", labelText), ...rows)
  for (const hint of hints) {
    wrap.append(el("span", "so-set-hint", hint))
  }
  return wrap
}

function start(locale: LocaleTag, root: HTMLElement): void {
  const all = getMessages(locale)
  const messages = all.settings

  const domains = el("textarea", "so-set-input")
  domains.rows = 3
  domains.spellcheck = false
  const delay = el("input", "so-set-input so-set-delay")
  delay.type = "number"
  delay.min = "0"
  delay.max = "60"
  delay.step = "0.1"
  const status = el("p", "so-set-status")
  status.setAttribute("role", "status")

  const recipients = toggle(messages.requireRecipients)
  const attachments = toggle(messages.requireAttachments)
  const subject = toggle(messages.requireSubject)
  const body = toggle(messages.requireBody)
  const custom = el("textarea", "so-set-input")
  custom.rows = 4
  custom.placeholder = messages.customChecksExample
  const limit = messages.customChecksLimit(MAX_CUSTOM_CHECKS, MAX_CUSTOM_CHECK_LENGTH)
  const customField = field(all.sections.customChecks, custom, messages.customChecksHint)
  const limits = el("span", "so-set-hint", limit)
  limits.id = "custom-checks-limit"
  custom.setAttribute("aria-label", all.sections.customChecks)
  custom.setAttribute("aria-describedby", limits.id)
  customField.append(limits)
  const clearCustomError = (): void => {
    custom.removeAttribute("aria-invalid")
    limits.classList.remove("so-set-error")
  }
  custom.addEventListener("input", clearCustomError)
  const sendAnyway = toggle(messages.allowSendAnyway)

  const fill = (): boolean => {
    let current
    try {
      current = currentSettings()
    } catch {
      root.classList.remove("loading")
      status.classList.add("so-set-error")
      status.textContent = messages.loadFailed
      root.replaceChildren(status)
      return false
    }
    domains.value = current.internalDomains.join("\n")
    delay.value = secondsToDelayMinutes(current.sendDelaySeconds)
    recipients.input.checked = current.requireRecipientConfirmation
    attachments.input.checked = current.requireAttachmentConfirmation
    subject.input.checked = current.requireSubjectConfirmation
    body.input.checked = current.requireBodyConfirmation
    custom.value = current.customChecks.join("\n")
    clearCustomError()
    sendAnyway.input.checked = current.allowSendAnyway
    return true
  }
  if (!fill()) {
    return
  }

  const setStatus = (text: string, ok: boolean): void => {
    status.textContent = text
    status.classList.toggle("so-set-error", !ok)
  }

  const setBusy = (busy: boolean): void => {
    for (const control of form.querySelectorAll<
      HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement
    >("input, textarea, button")) {
      control.disabled = busy
    }
  }
  const saved = (ok: boolean): void => {
    setBusy(false)
    if (ok && !fill()) {
      return
    }
    setStatus(ok ? messages.saved : messages.saveFailed, ok)
  }

  const save = el("button", "so-button so-button-primary", messages.save)
  save.type = "button"
  save.addEventListener("click", () => {
    const list = domains.value
      .split(DOMAIN_SEPARATORS)
      .map(item => item.trim())
      .filter(Boolean)
    const sendDelaySeconds = delayMinutesToSeconds(delay.value)
    if (list.length === 0) {
      setStatus(messages.invalid, false)
      return
    }
    const customChecks = parseCustomChecks(custom.value)
    if (!customChecks) {
      custom.setAttribute("aria-invalid", "true")
      limits.classList.add("so-set-error")
      setStatus(limit, false)
      custom.focus()
      return
    }
    const next = {
      internalDomains: list,
      sendDelaySeconds,
      requireRecipientConfirmation: recipients.input.checked,
      requireAttachmentConfirmation: attachments.input.checked,
      requireSubjectConfirmation: subject.input.checked,
      requireBodyConfirmation: body.input.checked,
      customChecks,
      allowSendAnyway: sendAnyway.input.checked,
    }
    setBusy(true)
    saveSettings(next, saved)
  })

  const reset = el("button", "so-button so-button-secondary", messages.reset)
  reset.type = "button"
  reset.addEventListener("click", () => {
    setBusy(true)
    clearSettings(saved)
  })

  const actions = el("div", "so-set-actions")
  actions.append(save, reset)

  const waiting = buildWaitingSection(all, locale)

  const form = el("div", "so-settings")
  form.append(
    el("h1", "so-set-title", messages.title),
    el("p", "so-set-intro", messages.intro),
    field(messages.domainsLabel, domains, messages.domainsHint),
    field(`${messages.delayLabel}（${messages.delayUnit}）`, delay, messages.delayHint),
    group(
      messages.checksLabel,
      [recipients.row, attachments.row, subject.row, body.row],
      messages.checksHint,
    ),
    customField,
    // The limit line is not decoration: without it the checkbox reads as
    // "this add-in can never stop me", which is not what it does.
    group(
      messages.strictnessLabel,
      [sendAnyway.row],
      messages.allowSendAnywayHint,
      messages.allowSendAnywayLimit,
    ),
    actions,
    status,
    waiting.element,
  )

  form.addEventListener("input", () => setStatus("", true))
  root.classList.remove("loading")
  root.replaceChildren(form)
  window.setInterval(waiting.refresh, 1000)
}

void Office.onReady(() => {
  const root = document.getElementById("root")
  if (!root) {
    return
  }
  const locale = resolveLocale(Office.context.displayLanguage, defaultConfig.fallbackLocale)
  document.documentElement.lang = locale
  document.title = `Mail Lookout — ${getMessages(locale).settings.title}`
  if (isFirstRunComplete()) {
    start(locale, root)
    return
  }

  root.classList.remove("loading")
  root.replaceChildren(
    buildFirstRunView(getMessages(locale), () => {
      completeFirstRun()
      start(locale, root)
    }),
  )
})
