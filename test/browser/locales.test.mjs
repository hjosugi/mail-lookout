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

const cases = [
  ["zh-CN", "zh-Hans", "打开检查清单", "主题", "设置", "发送前检查", "已发送。"],
  ["zh-HK", "zh-Hant", "開啟檢查清單", "主旨", "設定", "傳送前檢查", "已傳送。"],
  ["ko-KR", "ko", "확인 목록 열기", "제목", "설정", "보내기 전 확인", "전송했습니다."],
  ["de-AT", "de", "Prüfung öffnen", "Betreff", "Einstellungen", "Versand prüfen", "Gesendet."],
  ["es-MX", "es", "Abrir revisión", "Asunto", "Configuración", "Revisar envío", "Enviado."],
  ["fr-CA", "fr", "Vérifier", "Objet", "Paramètres", "Vérifier l’envoi", "Envoyé."],
  ["pt-BR", "pt-BR", "Abrir revisão", "Assunto", "Configurações", "Revisar envio", "Enviado."],
]

async function checkWidths(page) {
  for (const [width, scale] of [
    [420, 100],
    [320, 100],
    [320, 200],
  ]) {
    await page.setViewportSize({ width, height: 820 })
    const clipped = await page.evaluate(async scale => {
      document.documentElement.style.fontSize = scale + "%"
      await document.fonts.ready
      const nodes = document.querySelectorAll(
        "body,main,button,h1,h2,section,.so-section,.so-delay,.so-footer,.so-check-label,.so-recipient,.so-set-field,.ml-panel,.ml-header,.so-warning",
      )
      return [...nodes]
        .filter(n => n.clientWidth && n.scrollWidth > n.clientWidth + 2)
        .map(n => [n.className || n.tagName, n.scrollWidth, n.clientWidth])
    }, scale)
    assert.deepEqual(clipped, [], page.url() + " " + width + "px " + scale + "%")
  }
}

for (const [locale, tag, action, subject, title, review, sent] of cases) {
  test(locale + " localizes the add-in, preserves custom text and gates send", async t => {
    const { page, attempt, commands } = await fixture(t, browser, { locale, firstRun: true })
    const settings = await page("settings")
    const welcome = settings.locator(".so-first-run")
    await welcome.waitFor()
    assert.equal(await settings.locator("html").getAttribute("lang"), tag)
    assert.ok((await settings.title()).includes(title))
    await checkWidths(settings)
    await welcome.getByRole("button").click()
    const sample = "PO-042 / 納期 / " + subject
    await settings.locator("textarea").last().fill(sample)
    await settings.getByRole("checkbox").nth(2).check()
    await settings.locator(".so-button-primary").click()
    await settings.reload()
    assert.equal(await settings.locator("textarea").last().inputValue(), sample)
    await checkWidths(settings)
    await commands.reload()
    const blocked = await attempt()
    assert.equal(blocked.allowEvent, false)
    assert.equal(blocked.cancelLabel, action)
    assert.ok(blocked.errorMessage.includes(action))
    const pane = await page("taskpane")
    assert.equal(await pane.locator("html").getAttribute("lang"), tag)
    await pane.getByText(subject, { exact: true }).first().waitFor()
    await pane.getByText(sample, { exact: true }).waitFor()
    assert.equal(await pane.getByRole("checkbox").count(), 7)
    await checkWidths(pane)
    await (await reviewAll(pane)).click()
    await pane.waitForFunction(() => window.host.delivered === 1)
    assert.equal((await attempt()).allowEvent, false)

    const emu = await page("emulator")
    const select = emu.locator("#emu-locale")
    assert.equal(await select.inputValue(), tag)
    await emu.locator("#emu-custom-checks").fill(sample)
    await select.selectOption("en")
    await select.selectOption(tag)
    assert.equal(await emu.locator("html").getAttribute("lang"), tag)
    assert.equal(await emu.locator("#emu-review").innerText(), review)
    assert.equal(await emu.locator("#emu-custom-checks").inputValue(), sample)
    await emu.locator("#emu-delay").fill("0")
    await emu.locator("#emu-subject").fill("")
    await emu.locator("#emu-attachments").fill("")
    await emu.locator("#emu-review").click()
    assert.equal(await emu.locator(".so-warning").count(), 2)
    await checkWidths(emu)
    await (await reviewAll(emu)).click()
    await emu.getByText(sent, { exact: true }).first().waitFor()
  })
}
