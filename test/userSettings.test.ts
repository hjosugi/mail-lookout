import { afterEach, describe, expect, it, vi } from "vitest"

import { defaultConfig } from "@/config/defaults"
import { settingsFromConfig } from "@/config/settings"
import { clearSettings, currentSettings, loadConfig, saveSettings } from "@/office/userSettings"

function mailbox() {
  const values = new Map<string, unknown>([
    ["firstRunExperienceVersion", 1],
    ["sendDelaySeconds", 42],
    ["internalDomains", ["example.com"]],
  ])
  const store = {
    get: (key: string) => values.get(key),
    set: vi.fn((key: string, value: unknown) => values.set(key, value)),
    remove: (key: string) => values.delete(key),
    saveAsync: vi.fn((done: (result: { status: string }) => void) => done({ status: "ok" })),
  }
  vi.stubGlobal("Office", {
    context: { roamingSettings: store },
    AsyncResultStatus: { Succeeded: "ok" },
  })
  return { values, store }
}

afterEach(() => vi.unstubAllGlobals())

describe("Outlook checklist settings", () => {
  it("upgrades existing settings, saves edits and resets only the user options", () => {
    const { values } = mailbox()
    const done = vi.fn()
    const previous = currentSettings()
    expect(previous).toEqual({
      ...settingsFromConfig(defaultConfig),
      sendDelaySeconds: 42,
      internalDomains: ["example.com"],
    })
    saveSettings(
      {
        ...previous,
        requireSubjectConfirmation: true,
        customChecks: [" Date ", "単価", "Date"],
      },
      done,
    )
    expect(done).toHaveBeenCalledWith(true)
    expect(currentSettings()).toEqual({
      ...previous,
      requireSubjectConfirmation: true,
      customChecks: ["Date", "単価"],
    })
    saveSettings({ ...currentSettings(), customChecks: ["Quantity"] }, done)
    expect(loadConfig().customChecks).toEqual(["Quantity"])
    saveSettings({ ...currentSettings(), customChecks: [] }, done)
    expect(loadConfig().customChecks).toEqual([])
    clearSettings(done)
    expect(loadConfig()).toEqual(defaultConfig)
    expect([...values]).toEqual([["firstRunExperienceVersion", 1]])
  })

  it("rejects invalid reminders before touching any other settings", () => {
    const { store } = mailbox()
    const done = vi.fn()
    saveSettings({ ...currentSettings(), customChecks: [" "] }, done)
    expect(done).toHaveBeenCalledWith(false)
    expect(store.set).not.toHaveBeenCalled()
    expect(store.saveAsync).not.toHaveBeenCalled()
  })

  it("reports both synchronous and asynchronous Outlook failures", () => {
    const { store } = mailbox()
    const done = vi.fn()
    store.set.mockImplementationOnce(() => {
      throw new Error("Settings full")
    })
    saveSettings({ ...currentSettings(), customChecks: ["Price"] }, done)
    store.saveAsync.mockImplementationOnce(callback => callback({ status: "failed" }))
    clearSettings(done)
    expect(done.mock.calls).toEqual([[false], [false]])
  })
})

describe("settings failure recovery", () => {
  it("reports failure when Outlook storage is absent or inaccessible", () => {
    const done = vi.fn()
    expect(loadConfig()).toBe(defaultConfig)
    clearSettings(done)
    vi.stubGlobal("Office", {
      get context() {
        throw new Error("Unavailable")
      },
    })
    saveSettings(settingsFromConfig(defaultConfig), done)
    expect(done.mock.calls).toEqual([[false], [false]])
  })

  it.each(["save", "reset", "partial"])(
    "restores the original settings after a rejected %s",
    failure => {
      const { values, store } = mailbox()
      const original = new Map(values)
      const done = vi.fn()
      if (failure === "partial") {
        store.set
          .mockImplementationOnce((key, value) => values.set(key, value))
          .mockImplementationOnce(() => {
            throw new Error("Quota")
          })
      } else {
        store.saveAsync.mockImplementationOnce(cb => cb({ status: "failed" }))
      }
      if (failure === "reset") clearSettings(done)
      else
        saveSettings(
          { ...currentSettings(), internalDomains: ["changed.test"], allowSendAnyway: true },
          done,
        )
      expect(done.mock.calls).toEqual([[false]])
      expect(values).toEqual(original)
    },
  )
})
