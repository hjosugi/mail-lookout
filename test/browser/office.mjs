// Run the built add-in in separate Office runtimes. Every request is intercepted,
// including the Office.js script. Nothing in this fixture can deliver mail.
import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { delimiter, join, resolve } from "node:path"
import { chromium } from "playwright-core"

const origin = "https://mail-lookout.test"
const dist = resolve("dist")

export async function launch() {
  assert.ok(existsSync(join(dist, "commands.html")), "Run bun run build first")
  const names = ["google-chrome", "chromium", "chromium-browser", "brave", "brave-browser"]
  const executablePath =
    process.env.MAIL_LOOKOUT_BROWSER ||
    names
      .flatMap(name => process.env.PATH.split(delimiter).map(dir => join(dir, name)))
      .find(file => existsSync(file))
  assert.ok(executablePath, "Set MAIL_LOOKOUT_BROWSER to your browser executable")
  const browser = await chromium.launch({ executablePath })
  console.log(executablePath, browser.version())
  return browser
}

// Executed inside the browser in place of Office.js. Each document starts with
// its own roaming snapshot. Session data belongs to a single compose window.
function mockOffice({ locale, settings, firstRun }) {
  const id = new URL(location.href).searchParams.get("draft") ?? "one"
  const read = (key, fallback) => JSON.parse(localStorage.getItem(key)) ?? fallback
  const current = read("fixture-settings", {
    firstRunExperienceVersion: firstRun ? 0 : 1,
    internalDomains: ["inside.test"],
    sendDelaySeconds: 0,
    ...settings,
  })
  const draft = () => ({
    subject: "Order 42",
    body: "Quantity 15 at GBP 32 each.",
    to: [{ displayName: "Internal", emailAddress: " A@inside.test " }],
    cc: [{ displayName: "External", emailAddress: "b@outside.test" }],
    bcc: [{ displayName: "Other", emailAddress: "c@outside.test" }],
    attachments: [
      { id: "file", name: "order.pdf", size: 2048, isInline: false },
      { id: "logo", name: "logo.png", size: 123, isInline: true },
    ],
    scheduled: 0,
    ...read("fixture-draft-" + id, {}),
  })
  const host = (window.host = {
    sendCalls: 0,
    delivered: 0,
    failure: null,
    edit: fields =>
      localStorage.setItem("fixture-draft-" + id, JSON.stringify({ ...draft(), ...fields })),
  })
  const reply = (cb, value, failed = false) =>
    queueMicrotask(() =>
      cb(
        failed
          ? { status: "failed", error: { message: "Host rejected operation" } }
          : { status: "ok", value },
      ),
    )
  const getter = field => ({
    getAsync(...args) {
      const data = draft()
      const value =
        field === "body" && args[1]?.bodyMode === 1 && data.replyText !== undefined
          ? data.replyText
          : data[field]
      reply(
        args.at(-1),
        field === "scheduled" && value ? new Date(value) : value,
        host.failure === field,
      )
    },
  })
  window.Office = {
    onReady: cb => Promise.resolve().then(cb),
    AsyncResultStatus: { Succeeded: "ok", Failed: "failed" },
    CoercionType: { Text: "text" },
    MailboxEnums: { BodyMode: { HostConfig: 1 }, ComposeType: { Reply: "reply" } },
    actions: {
      associate: (name, fn) => {
        window[name] = fn
      },
    },
    context: {
      displayLanguage: locale,
      roamingSettings: {
        get: key => current[key],
        set: (key, value) => {
          current[key] = value
        },
        remove: key => {
          delete current[key]
        },
        saveAsync(cb) {
          if (host.failure !== "save")
            localStorage.setItem("fixture-settings", JSON.stringify(current))
          reply(cb, undefined, host.failure === "save")
        },
      },
      mailbox: {
        userProfile: { emailAddress: "sender@inside.test" },
        item: {
          subject: getter("subject"),
          body: getter("body"),
          getComposeTypeAsync(cb) {
            reply(cb, { composeType: draft().composeType ?? "newMail" })
          },
          to: getter("to"),
          cc: getter("cc"),
          bcc: getter("bcc"),
          getAttachmentsAsync: getter("attachments").getAsync,
          delayDeliveryTime: getter("scheduled"),
          sessionData: {
            getAllAsync: cb => reply(cb, read("fixture-session-" + id, {})),
            setAsync(key, value, cb) {
              localStorage.setItem("fixture-session-" + id, JSON.stringify({ [key]: value }))
              reply(cb)
            },
          },
          sendAsync(_, cb) {
            host.sendCalls++
            if (host.failure === "noCallback") return
            if (host.failure === "throw") throw new Error("Permission denied")
            if (host.failure === "reject") return reply(cb, undefined, true)
            window.fireSendEvent().then(result => {
              if (result.allowEvent) host.delivered++
              reply(cb, undefined, !result.allowEvent)
            })
          },
        },
      },
    },
  }
}

export async function fixture(t, browser, options = {}) {
  const errors = []
  const context = await browser.newContext({
    viewport: { width: 420, height: 820 },
    locale: options.locale ?? "en-GB",
    serviceWorkers: "block",
  })
  t.after(async () => {
    await context.close()
    assert.deepEqual(errors, [])
  })
  context.setDefaultTimeout(5000)
  await context.route("**/*", route => {
    const url = new URL(route.request().url())
    if (url.href === "https://appsforoffice.microsoft.com/lib/1/hosted/office.js") {
      return route.fulfill({
        contentType: "application/javascript",
        body: `(${mockOffice.toString()})(${JSON.stringify({ locale: "en-GB", ...options })})`,
      })
    }
    if (url.origin === origin) return route.fulfill({ path: join(dist, url.pathname) })
    errors.push("Unexpected network request to " + url.hostname)
    return route.abort()
  })
  const page = async (name, id = "one") => {
    const tab = await context.newPage()
    tab.on("pageerror", error => errors.push(error.message))
    await tab.goto(`${origin}/${name}.html?draft=${id}`)
    return tab
  }
  const commands = await page("commands")
  const attempt = () =>
    commands.evaluate(() => new Promise(completed => window.onMessageSendHandler({ completed })))
  await context.exposeFunction("fireSendEvent", attempt)
  return { page, commands, attempt, context }
}

export async function reviewAll(pane) {
  const boxes = pane.locator(".so-section").getByRole("checkbox")
  const send = pane.locator(".so-button-primary")
  await boxes.first().waitFor()
  for (const box of await boxes.all()) {
    if (!(await box.isChecked())) {
      assert.ok(await send.isDisabled())
      await box.check()
    }
  }
  assert.ok(await send.isEnabled())
  return send
}
