import { afterEach, describe, expect, it, vi } from "vitest"
import { completeFirstRun, isFirstRunComplete } from "@/office/firstRun"

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("onboarding", () => {
  it("uses the mailbox version even without browser storage", () => {
    const values = new Map<string, unknown>()
    const settings = {
      get: (key: string) => values.get(key),
      set: (key: string, value: unknown) => values.set(key, value),
      saveAsync: vi.fn((done: (result: { status: string }) => void) => done({ status: "ok" })),
    }
    vi.stubGlobal("Office", {
      context: { roamingSettings: settings },
      AsyncResultStatus: { Failed: "failed" },
    })
    expect(isFirstRunComplete()).toBe(false)
    completeFirstRun()
    expect(settings.saveAsync).toHaveBeenCalledOnce()
    expect(values.get("firstRunExperienceVersion")).toBe(1)
    expect(isFirstRunComplete()).toBe(true)
    values.set("firstRunExperienceVersion", 0)
    expect(isFirstRunComplete()).toBe(false)
  })

  it.each(["missing", "throws", "failed"])("uses a local copy when roaming is %s", mode => {
    const items = new Map<string, string>()
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => items.get(key),
        setItem: (key: string, value: string) => items.set(key, value),
      },
    })
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const unavailable = () => {
      throw new Error("Offline")
    }
    if (mode !== "missing") {
      vi.stubGlobal("Office", {
        AsyncResultStatus: { Failed: "failed" },
        context: {
          roamingSettings: {
            get: unavailable,
            set: mode === "throws" ? unavailable : vi.fn(),
            saveAsync: (done: (result: { status: string }) => void) => done({ status: "failed" }),
          },
        },
      })
    }
    expect(isFirstRunComplete()).toBe(false)
    completeFirstRun()
    expect(isFirstRunComplete()).toBe(true)
    expect(warn).toHaveBeenCalledTimes(mode === "missing" ? 0 : 1)
  })
})
