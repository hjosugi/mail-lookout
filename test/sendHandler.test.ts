import { afterEach, describe, expect, it, vi } from "vitest"

import { collectSnapshot } from "@/office/collect"
import { onMessageSendHandler } from "@/office/sendHandler"
import { buildReviewModel } from "@/domain/review"
import { loadConfig } from "@/office/userSettings"
import { rememberConfirmation, snapshotFingerprint } from "@/office/smartAlert"

type Done = (result: { status: string; value?: unknown; error?: { message: string } }) => void

const succeed = (value: unknown) => ({
  getAsync: vi.fn((...args: unknown[]) => {
    const done = args.at(-1) as Done
    done({ status: "ok", value })
  }),
})
const fail = (...args: unknown[]): void => {
  const done = args.at(-1) as Done
  done({ status: "failed", error: { message: "Draft read failed" } })
}

const noChecks = {
  requireRecipientConfirmation: false,
  requireBodyConfirmation: false,
  requireAttachmentConfirmation: false,
  requireSubjectConfirmation: false,
}

function office(settings: Record<string, unknown> = {}) {
  const storage = new Map<string, string>()
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
  })
  const item = {
    subject: succeed("Order 42"),
    body: succeed("Please confirm the price."),
    to: succeed([{ displayName: "Alex", emailAddress: " A@EXAMPLE.test " }]),
    cc: succeed([{ emailAddress: "b@example.test" }]),
    bcc: succeed([{ emailAddress: "hidden@outside.test" }]),
    getAttachmentsAsync: succeed([
      { id: "a", name: "document.pdf", size: 0 },
      { id: "b", name: "image.jpg", isInline: true },
    ]).getAsync,
    delayDeliveryTime: succeed(0),
  }
  const context = {
    mailbox: { userProfile: { emailAddress: " SENDER@example.TEST " }, item },
    roamingSettings: { get: (key: string) => settings[key] },
    displayLanguage: "en-GB",
  }
  vi.stubGlobal("Office", {
    AsyncResultStatus: { Succeeded: "ok", Failed: "failed" },
    CoercionType: { Text: "text" },
    context,
  })
  vi.spyOn(console, "error").mockImplementation(() => {})
  vi.spyOn(console, "warn").mockImplementation(() => {})
  return { context, item }
}

async function attempt(): Promise<Office.SmartAlertsEventCompletedOptions> {
  const completed = vi.fn()
  await onMessageSendHandler({ completed } as unknown as Office.AddinCommands.Event)
  expect(completed).toHaveBeenCalledTimes(1)
  return completed.mock.calls[0]?.[0] as Office.SmartAlertsEventCompletedOptions
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe("Outlook compose and send", () => {
  it("reads every header in order, normalises addresses and preserves attachment details", async () => {
    const { item } = office()
    const snapshot = await collectSnapshot(item as unknown as Office.MessageCompose)
    expect(snapshot).toMatchObject({
      senderEmail: "sender@example.test",
      recipients: [
        { field: "to", displayName: "Alex", emailAddress: "a@example.test" },
        { field: "cc", displayName: "", emailAddress: "b@example.test" },
        { field: "bcc", displayName: "", emailAddress: "hidden@outside.test" },
      ],
      attachments: [
        { id: "a", name: "document.pdf", size: 0, isInline: false },
        { id: "b", name: "image.jpg", size: null, isInline: true },
      ],
    })
    expect(item.body.getAsync).toHaveBeenCalledWith("text", expect.any(Function))
  })

  it("cancels repeated manual sends, consumes one matching review and requires a new one", async () => {
    const { item, context } = office({ customChecks: ["Price"] })
    context.displayLanguage = "ja-JP"
    const snapshot = await collectSnapshot(item as unknown as Office.MessageCompose)
    const fingerprint = snapshotFingerprint(snapshot, buildReviewModel(snapshot, loadConfig()))
    const blocked = {
      allowEvent: false,
      commandId: "ReviewPaneButton",
      cancelLabel: "確認画面を開く",
    }
    expect(await attempt()).toMatchObject(blocked)
    expect(await attempt()).toMatchObject(blocked)
    rememberConfirmation(fingerprint)
    expect(await attempt()).toEqual({ allowEvent: true })
    expect(await attempt()).toMatchObject(blocked)
  })

  it("creates one persistent ID per compose session without changing unrelated session data", async () => {
    const { item } = office()
    const values: Record<string, string> = { other: "keep" }
    const sessionData = {
      getAllAsync: (done: Done) => done({ status: "ok", value: values }),
      setAsync: vi.fn((key: string, value: string, done: Done) => {
        values[key] = value
        done({ status: "ok" })
      }),
    }
    const message = { ...item, sessionData } as unknown as Office.MessageCompose
    const one = await collectSnapshot(message)
    expect(one.sessionId).toBeTruthy()
    expect((await collectSnapshot(message)).sessionId).toBe(one.sessionId)
    expect(sessionData.setAsync).toHaveBeenCalledOnce()
    expect(values.other).toBe("keep")
  })

  it("allows scheduled sends without reading the draft", async () => {
    const { item } = office()
    item.delayDeliveryTime = succeed(new Date(Date.now() + 60_000))
    expect(await attempt()).toEqual({ allowEvent: true })
    expect(item.subject.getAsync).not.toHaveBeenCalled()
  })

  it("allows an ordinary draft with every check off, but still flags missing files", async () => {
    const { item } = office(noChecks)
    expect(await attempt()).toEqual({ allowEvent: true })
    item.getAttachmentsAsync = succeed([]).getAsync
    item.body = succeed("別添をご確認ください")
    expect(await attempt()).toMatchObject({ allowEvent: false, commandId: "ReviewPaneButton" })
  })

  it.each(["subject", "body", "to", "cc", "bcc", "delayDeliveryTime", "attachments"] as const)(
    "does not silently treat an unreadable %s as empty when checks are off",
    async field => {
      const { item } = office(noChecks)
      const read = field === "attachments" ? item.getAttachmentsAsync : item[field].getAsync
      read.mockImplementationOnce(fail)
      const result = await attempt()
      expect(result.allowEvent).toBe(false)
      expect(result.sendModeOverride).toBeUndefined()
      expect(await attempt()).toEqual({ allowEvent: true })
    },
  )

  it("honours the explicit Send Anyway opt-in even on a synchronous Outlook error", async () => {
    const { item } = office({ ...noChecks, allowSendAnyway: true })
    item.bcc.getAsync.mockImplementationOnce(() => {
      throw new Error("Unavailable")
    })
    expect(await attempt()).toMatchObject({ allowEvent: false, sendModeOverride: "promptUser" })
  })

  it.each(["roamingSettings", "displayLanguage", "mailbox"])(
    "always replies to Outlook if the %s accessor throws",
    async field => {
      const { context } = office()
      Object.defineProperty(context, field, {
        get() {
          throw new Error("Host unavailable")
        },
      })
      expect(await attempt()).toMatchObject({ allowEvent: false })
    },
  )

  it("does not authorise a send using partial settings if an Outlook settings read fails", async () => {
    const { context } = office(noChecks)
    context.roamingSettings.get = () => {
      throw new Error("Cannot read settings")
    }
    const result = await attempt()
    expect(result.allowEvent).toBe(false)
    expect(result.commandId).toBeUndefined()
  })

  it("times out a missing callback and ignores late or duplicate replies", async () => {
    vi.useFakeTimers()
    const { item } = office(noChecks)
    let reply: Done | undefined
    item.bcc.getAsync.mockImplementationOnce(cb => {
      reply = cb as Done
    })
    const completed = vi.fn()
    const pending = onMessageSendHandler({ completed } as unknown as Office.AddinCommands.Event)
    await vi.advanceTimersByTimeAsync(15_000)
    expect(completed).toHaveBeenCalledWith(expect.objectContaining({ allowEvent: false }))
    reply?.({ status: "ok", value: [] })
    reply?.({ status: "ok", value: [] })
    await pending
    expect(completed).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it("never calls completed twice if the host throws after receiving a result", async () => {
    office(noChecks)
    const completed = vi.fn(() => {
      throw new Error("host disconnected")
    })
    await onMessageSendHandler({ completed } as unknown as Office.AddinCommands.Event)
    expect(completed).toHaveBeenCalledTimes(1)
  })
})

it("keeps the configured send mode when Outlook fails to supply a schedule", async () => {
  const { item } = office({ allowSendAnyway: true })
  item.delayDeliveryTime.getAsync.mockImplementationOnce(fail)
  expect(await attempt()).toMatchObject({ allowEvent: false, sendModeOverride: "promptUser" })
})

it("handles missing host error details without approving an unreadable draft", async () => {
  const { item } = office(noChecks)
  item.to.getAsync.mockImplementationOnce(cb => (cb as Done)({ status: "failed" }))
  expect(await attempt()).toMatchObject({ allowEvent: false })
})

it("blocks on a session lookup failure instead of reusing content-only progress", async () => {
  const { item } = office(noChecks)
  Object.assign(item, { sessionData: { getAllAsync: fail } })
  expect(await attempt()).toMatchObject({ allowEvent: false })
})

describe("attachment warnings in replies", () => {
  const quote = "From: Original message\nSee attached sample-order.pdf."
  const answer = "Thanks, I have received it."
  function reply(current: string | null, composeType = "reply", full = answer + quote) {
    const { item } = office(noChecks)
    Object.assign(Office, {
      MailboxEnums: { BodyMode: { HostConfig: 1 }, ComposeType: { Reply: "reply" } },
    })
    Object.assign(item, {
      getComposeTypeAsync: succeed({ composeType }).getAsync,
      getAttachmentsAsync: succeed([{ id: "sig", name: "signature.png", isInline: true }]).getAsync,
    })
    item.body.getAsync.mockImplementation((...args: unknown[]) => {
      const hostMode = (args[1] as { bodyMode?: number })?.bodyMode === 1
      if (hostMode && current === null) return fail(...args)
      succeed(hostMode ? current : full).getAsync(...args)
    })
    return item as unknown as Office.MessageCompose
  }

  it("avoids an attachment warning triggered only by the quoted message", async () => {
    const item = reply(answer)
    const snapshot = await collectSnapshot(item)
    expect(snapshot.body).toBe(answer + quote)
    const model = buildReviewModel(snapshot, loadConfig())
    expect(model.warnings).toEqual([])
    expect(await attempt()).toEqual({ allowEvent: true })
    const changed = await collectSnapshot(reply(answer, "reply", answer + quote + " (revised)"))
    expect(snapshotFingerprint(changed, buildReviewModel(changed, loadConfig()))).not.toBe(
      snapshotFingerprint(snapshot, model),
    )
  })

  it.each([
    ["failed optional read", null, "reply"],
    ["empty optional read", "", "reply"],
    ["inconsistent text", "Unrelated", "reply"],
    ["forward", answer, "forward"],
    ["full conversation", answer + quote, "reply"],
    ["new message", answer, "newMail"],
  ])("retains the original warning for %s", async (_, current, kind) => {
    reply(current, kind ?? "reply")
    expect((await attempt()).allowEvent).toBe(false)
  })

  it("keeps warnings for words in the new reply or subject", async () => {
    reply("La pièce jointe est prête.", "reply", "La pièce jointe est prête." + quote)
    expect((await attempt()).allowEvent).toBe(false)
    const item = reply(answer)
    item.subject.getAsync = succeed("Fichier en pièce jointe").getAsync
    expect((await attempt()).allowEvent).toBe(false)
  })
})
