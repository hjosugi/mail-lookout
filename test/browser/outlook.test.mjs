import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { fixture, launch, reviewAll } from "./office.mjs"

let browser
before(async () => {
  browser = await launch()
})
after(async () => {
  await browser?.close()
})

for (const locale of ["en-GB", "ja-JP"]) {
  const ja = locale === "ja-JP"
  test(`${locale} onboarding, settings, mandatory checks, one send and reset`, async t => {
    const { page, attempt, commands } = await fixture(t, browser, { locale, firstRun: true })
    const settings = await page("settings")
    const welcome = settings.locator(".so-first-run")
    await welcome.waitFor()
    assert.equal(await welcome.getByRole("link").count(), 2)
    await welcome.getByRole("button").click()
    const subject = settings.getByRole("checkbox", {
      name: ja ? "件名を毎回確認する" : "Always confirm the subject",
    })
    const custom = settings.getByRole("textbox", {
      name: ja ? "独自のチェック項目" : "Custom checks",
    })
    const save = settings.locator(".so-button-primary")
    assert.equal(await subject.isChecked(), false)
    await subject.check()
    await custom.fill("a".repeat(121))
    await save.click()
    assert.equal(await custom.getAttribute("aria-invalid"), "true")
    const checks = ja
      ? ["納品日", "数量", "単価", "注文番号"]
      : ["Date", "Quantity", "Price", "Reference"]
    await custom.fill(["", ...checks, "  " + checks[0] + " "].join("\n"))
    await save.click()
    assert.equal(
      await settings.locator(".so-set-status").textContent(),
      ja ? "保存しました。" : "Saved.",
    )
    await settings.reload()
    assert.equal(await custom.inputValue(), checks.join("\n"))
    assert.ok(await subject.isChecked())
    // Roaming settings are loaded once per runtime. Start a fresh send event.
    await commands.reload()
    const blocked = await attempt()
    assert.equal(blocked.allowEvent, false)
    assert.equal(blocked.commandId, "ReviewPaneButton")
    assert.equal(blocked.cancelLabel, ja ? "確認画面を開く" : "Open review")
    const pane = await page("taskpane")
    await pane.locator(".so-dialog").waitFor()
    assert.equal(await pane.getByRole("checkbox").count(), 10)
    assert.equal(await pane.locator(".so-badge-external").count(), 2)
    assert.deepEqual(await pane.locator(".so-recipient-email").allTextContents(), [
      "a@inside.test",
      "b@outside.test",
      "c@outside.test",
    ])
    assert.deepEqual(await pane.locator(".so-attachment-name").allTextContents(), ["order.pdf"])
    const first = pane.getByRole("checkbox").first()
    await first.focus()
    await pane.keyboard.press("Space")
    await pane.reload()
    assert.ok(await first.isChecked())
    const send = await reviewAll(pane)
    const last = pane.getByRole("checkbox").last()
    await last.uncheck()
    assert.ok(await send.isDisabled())
    assert.equal((await attempt()).allowEvent, false)
    await last.check()
    await send.click()
    await pane.waitForFunction(() => window.host.delivered === 1)
    assert.equal(await pane.evaluate(() => window.host.sendCalls), 1)
    assert.equal((await attempt()).allowEvent, false)
    await settings.locator(".so-button-secondary").click()
    await settings.reload()
    assert.equal(await subject.isChecked(), false)
    assert.equal(await custom.inputValue(), "")
    await pane.reload()
    await pane.locator(".so-dialog").waitFor()
    assert.equal(await pane.getByRole("checkbox").count(), 5)
    assert.equal(await pane.locator("input:checked").count(), 0)
  })

  test(`${locale} emulator, empty subject, forgotten file and narrow panes`, async t => {
    const { page } = await fixture(t, browser, {
      locale,
      settings: { customChecks: ["<strong>Price</strong>", "x".repeat(120)] },
    })
    const pane = await page("taskpane")
    const settings = await page("settings")
    const emu = await page("emulator")
    await emu.locator("#emu-locale").selectOption(locale.slice(0, 2))
    await emu.locator("#emu-custom-checks").fill("Date\nPrice")
    await emu.locator("#emu-subject").fill(" ")
    await emu.locator("#emu-attachments").fill("")
    await emu.locator("#emu-body").fill(ja ? "別添" : "See attached")
    await emu.locator("#emu-delay").fill("0")
    await emu.locator("#emu-review").click()
    assert.equal(await emu.locator(".so-warning").count(), 2)
    assert.equal(
      await emu
        .getByRole("checkbox", { name: ja ? "件名なしで送信する" : "Send without a subject" })
        .count(),
      1,
    )
    assert.equal(await pane.locator(".so-check-label strong").count(), 0)
    await pane.getByText("<strong>Price</strong>", { exact: true }).waitFor()
    for (const tab of [pane, settings, emu]) {
      for (const [width, scale, theme] of [
        [420, 100, "light"],
        [320, 100, "light"],
        [320, 200, "dark"],
      ]) {
        await tab.setViewportSize({ width, height: 820 })
        await tab.emulateMedia({ colorScheme: theme })
        const overflow = await tab.evaluate(async scale => {
          document.documentElement.style.fontSize = scale + "%"
          await document.fonts.ready
          return [
            ...document.querySelectorAll(
              "body,main,button,section,.so-footer,.so-check-label,.so-recipient,.so-set-field,.ml-panel",
            ),
          ]
            .filter(node => node.clientWidth && node.scrollWidth > node.clientWidth + 2)
            .map(node => node.className || node.tagName)
        }, scale)
        assert.deepEqual(overflow, [], `${tab.url()} at ${width}px and ${scale}%`)
      }
    }
    await (await reviewAll(emu)).click()
    await emu
      .getByText(ja ? "送信しました。" : "Sent.", { exact: true })
      .first()
      .waitFor()
  })
}

test("a quoted attachment alone does not warn, edits to quoted history still stop sending", async t => {
  const { page, commands, attempt } = await fixture(t, browser)
  await commands.evaluate(() =>
    window.host.edit({
      body: "Thanks!From: Original sender\nSee attached file.",
      replyText: "Thanks!",
      composeType: "reply",
      attachments: [],
    }),
  )
  assert.equal((await attempt()).allowEvent, false)
  const pane = await page("taskpane")
  await pane.locator(".so-dialog").waitFor()
  assert.equal(await pane.locator(".so-warning").count(), 0)
  const send = await reviewAll(pane)
  await pane.evaluate(() =>
    window.host.edit({ body: "Thanks!From: Original sender\nSee attached revised file." }),
  )
  await send.click()
  await pane.getByText(/draft or checklist changed/i).waitFor()
  assert.equal(await pane.evaluate(() => window.host.sendCalls), 0)
  await pane.evaluate(() =>
    window.host.edit({ body: "See attached.\nFrom: Original sender", replyText: "See attached." }),
  )
  await pane.reload()
  await pane.locator(".so-warning").waitFor()
  assert.equal(await pane.locator(".so-warning").count(), 1)
})

for (const failure of ["throw", "reject"]) {
  test(`sendAsync ${failure} revokes approval, keeps ticks and allows one retry`, async t => {
    const { page, attempt } = await fixture(t, browser)
    const pane = await page("taskpane")
    await pane.evaluate(mode => {
      window.host.failure = mode
    }, failure)
    await (await reviewAll(pane)).click()
    const retry = pane.getByRole("button", { name: "Retry" })
    await retry.waitFor()
    assert.equal((await attempt()).allowEvent, false)
    assert.equal(await pane.evaluate(() => window.host.delivered), 0)
    await pane.evaluate(() => {
      window.host.failure = null
    })
    await retry.click()
    await pane.waitForFunction(() => window.host.delivered === 1)
    assert.equal(await pane.evaluate(() => window.host.sendCalls), 2)
    assert.equal((await attempt()).allowEvent, false)
  })
}

test("countdown resumes only for the same draft, keeps focus and supports Back and Cancel", async t => {
  const { page, attempt, context } = await fixture(t, browser)
  await context.clock.install()
  const pane = await page("taskpane")
  const send = await reviewAll(pane)
  await pane.locator(".so-delay-input").fill("0.5")
  await send.click()
  const cancel = pane.getByRole("button", { name: "Cancel" })
  await cancel.focus()
  await context.clock.fastForward(1500)
  assert.ok(await cancel.evaluate(node => node === document.activeElement))
  assert.equal((await attempt()).cancelLabel, "Open status")
  const other = await page("taskpane", "two")
  await other.locator(".so-dialog").waitFor()
  assert.equal(await other.locator("input:checked").count(), 0)
  const settings = await page("settings")
  await settings.locator(".so-waiting-subject").waitFor()
  await pane.reload()
  await pane.getByRole("button", { name: "Back to draft" }).click()
  assert.equal(await pane.locator("input:checked").count(), 5)
  assert.equal(await pane.locator(".so-delay-input").inputValue(), "0.5")
  await pane.locator(".so-delay-input").fill("0.1")
  await send.click()
  await pane.getByRole("button", { name: "Back to draft" }).click()
  assert.equal(await pane.locator(".so-delay-input").inputValue(), "0.1")
  await send.click()
  await cancel.click()
  await context.clock.fastForward(40_000)
  assert.equal(await pane.locator("input:checked").count(), 0)
  assert.equal(await pane.evaluate(() => window.host.sendCalls), 0)
  assert.equal(await settings.locator(".so-waiting-item").count(), 0)
  assert.equal((await attempt()).cancelLabel, "Open review")
})

test("live countdown sends once, an expired closed pane never auto-sends", async t => {
  const { page, context } = await fixture(t, browser, { settings: { sendDelaySeconds: 6 } })
  await context.clock.install()
  const pane = await page("taskpane")
  await (await reviewAll(pane)).click()
  await pane.close()
  await context.clock.fastForward(7000)
  const reopened = await page("taskpane")
  await reopened.locator(".so-dialog").waitFor()
  assert.equal(await reopened.evaluate(() => window.host.sendCalls), 0)
  assert.equal(await reopened.locator("input:checked").count(), 5)
  await reopened.locator(".so-button-primary").click()
  await context.clock.fastForward(6100)
  await reopened.waitForFunction(() => window.host.delivered === 1)
  await context.clock.fastForward(60_000)
  assert.equal(await reopened.evaluate(() => window.host.sendCalls), 1)
})

for (const [name, change] of [
  ["subject", { subject: "Edited" }],
  ["body", { body: "New amount" }],
  ["Bcc", { bcc: [] }],
  ["file", { attachments: [] }],
  ["schedule", { scheduled: 4_102_444_800_000 }],
]) {
  test(`editing ${name} during the delay prevents submission`, async t => {
    const { page, context, attempt } = await fixture(t, browser, {
      settings: { sendDelaySeconds: 6 },
    })
    await context.clock.install()
    const pane = await page("taskpane")
    await (await reviewAll(pane)).click()
    await pane.evaluate(change => window.host.edit(change), change)
    await context.clock.fastForward(6100)
    if (name === "schedule") {
      await pane.getByText(/message is scheduled/).waitFor()
      assert.equal((await attempt()).allowEvent, true)
    } else {
      await pane.getByRole("button", { name: "Open review" }).click()
      await pane.locator(".so-dialog").waitFor()
      assert.equal(await pane.locator("input:checked").count(), 0)
      assert.equal((await attempt()).allowEvent, false)
    }
    assert.equal(await pane.evaluate(() => window.host.sendCalls), 0)
  })
}

test("maximal custom-only review, save rejection, policy edits and Send Anyway opt-in", async t => {
  const { page, attempt, commands } = await fixture(t, browser, {
    settings: {
      requireRecipientConfirmation: false,
      requireAttachmentConfirmation: false,
      requireBodyConfirmation: false,
    },
  })
  assert.equal((await attempt()).allowEvent, true)
  const settings = await page("settings")
  const custom = settings.getByRole("textbox", { name: "Custom checks" })
  const save = settings.getByRole("button", { name: "Save", exact: true })
  const rows = Array.from({ length: 20 }, (_, i) => String(i).padStart(120, "あ"))
  await custom.fill([...rows, "extra"].join("\n"))
  await save.click()
  assert.equal(await custom.getAttribute("aria-invalid"), "true")
  await custom.fill(rows.join("\n"))
  await settings.getByRole("checkbox", { name: "Offer Send Anyway" }).check()
  await settings.evaluate(() => {
    window.host.failure = "save"
  })
  await save.click()
  await settings.getByText(/couldn't save/).waitFor()
  assert.ok(await save.isEnabled())
  assert.equal(
    await settings.evaluate(() => Office.context.roamingSettings.get("allowSendAnyway")),
    undefined,
  )
  await settings.evaluate(() => {
    window.host.failure = null
  })
  await save.click()
  await commands.reload()
  const result = await attempt()
  assert.equal(result.sendModeOverride, "promptUser")
  assert.equal(result.allowEvent, false)
  const pane = await page("taskpane")
  await pane.locator(".so-dialog").waitFor()
  assert.equal(await pane.getByRole("checkbox").count(), 20)
  await reviewAll(pane)
  await custom.fill(rows.reverse().join("\n"))
  await save.click()
  await commands.reload()
  // A still-open pane has the old settings. The next event must reject its approval.
  await pane.locator(".so-button-primary").click()
  await pane.getByRole("button", { name: "Retry" }).waitFor()
  assert.equal(await pane.evaluate(() => window.host.delivered), 0)
  await pane.reload()
  await pane.locator(".so-dialog").waitFor()
  assert.equal(await pane.locator("input:checked").count(), 0)
  assert.ok(await pane.locator(".so-button-primary").isDisabled())
})

test("the eleventh countdown waits for a free slot and a manual retry", async t => {
  const { page, context } = await fixture(t, browser, {
    settings: {
      sendDelaySeconds: 600,
      requireRecipientConfirmation: false,
      requireAttachmentConfirmation: false,
    },
  })
  await context.clock.install()
  for (let i = 0; i < 10; i++) {
    const pane = await page("taskpane", String(i))
    const send = await reviewAll(pane)
    if (i === 0) await pane.locator(".so-delay-input").fill("1")
    await send.click()
    await pane.getByRole("button", { name: "Cancel" }).waitFor()
    await pane.close()
  }
  const next = await page("taskpane")
  await (await reviewAll(next)).click()
  await next.getByText(/limit \(10\)/).waitFor()
  await context.clock.fastForward(70_000)
  assert.equal(await next.evaluate(() => window.host.sendCalls), 0)
  await next.getByRole("button", { name: "Retry" }).click()
  await next.getByRole("button", { name: "Cancel" }).waitFor()
  assert.equal(await next.locator(".so-waiting-item").count(), 9)
  await next.getByRole("button", { name: "Cancel" }).click()
  assert.equal(await next.evaluate(() => window.host.sendCalls), 0)
})

test("blocked storage and unreadable fields cannot submit unverified mail", async t => {
  const { page, attempt } = await fixture(t, browser)
  const pane = await page("taskpane")
  const send = await reviewAll(pane)
  await pane.evaluate(() => {
    window.host.failure = "bcc"
  })
  await send.click()
  const retry = pane.getByRole("button", { name: "Retry" })
  await retry.waitFor()
  assert.equal(await pane.evaluate(() => window.host.sendCalls), 0)
  await pane.evaluate(() => {
    window.host.failure = null
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("mail-lookout:"))
        throw new DOMException("Quota exceeded", "QuotaExceededError")
      set.call(this, key, value)
    }
  })
  await retry.click()
  await retry.waitFor()
  assert.equal(await pane.evaluate(() => window.host.sendCalls), 0)
  assert.equal((await attempt()).allowEvent, false)
})

test("a stale second pane cannot submit a cancelled countdown", async t => {
  const { page, context } = await fixture(t, browser, { settings: { sendDelaySeconds: 6 } })
  await context.clock.install()
  const first = await page("taskpane")
  await (await reviewAll(first)).click()
  const second = await page("taskpane")
  await second.getByRole("button", { name: "Cancel" }).click()
  await context.clock.fastForward(6100)
  await first.getByText(/message was not sent/).waitFor()
  assert.equal(await first.evaluate(() => window.host.sendCalls), 0)
  assert.equal(await second.evaluate(() => window.host.sendCalls), 0)
})

test("an unknown send result expires the approval and never retries automatically", async t => {
  const { page, context, attempt } = await fixture(t, browser)
  await context.clock.install()
  const pane = await page("taskpane")
  const send = await reviewAll(pane)
  await pane.evaluate(() => {
    window.host.failure = "noCallback"
  })
  await send.click()
  await pane.waitForFunction(() => window.host.sendCalls === 1)
  await context.clock.fastForward(16_000)
  await pane.getByText(/Check Sent Items/).waitFor()
  assert.equal(await pane.getByRole("button").count(), 0)
  assert.equal((await attempt()).allowEvent, false)
  await context.clock.fastForward(120_000)
  assert.equal(await pane.evaluate(() => window.host.sendCalls), 1)
})
