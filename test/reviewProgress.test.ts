import { describe, expect, it } from "vitest"

import { defaultConfig } from "@/config/defaults"
import { buildReviewModel, initialReviewState } from "@/domain/review"
import type { ReviewState } from "@/domain/review"
import type { MessageSnapshot } from "@/domain/types"
import {
  MAX_PENDING_REVIEWS,
  clearProgress,
  countWaiting,
  listWaiting,
  loadProgress,
  saveProgress,
} from "@/office/reviewProgress"
import type { StorageLike, WaitingDisplay } from "@/office/reviewProgress"
import { snapshotFingerprint } from "@/office/smartAlert"

class MemoryStorage implements StorageLike {
  readonly values = new Map<string, string>()
  getItem(key: string): string | null {
    return this.values.get(key) ?? null
  }
  setItem(key: string, value: string): void {
    this.values.set(key, value)
  }
  removeItem(key: string): void {
    this.values.delete(key)
  }
}

const snapshot: MessageSnapshot = {
  subject: "Quarterly review",
  body: "Body",
  senderEmail: "me@example.com",
  recipients: [
    { field: "to", displayName: "Aki", emailAddress: "aki@example.com" },
    { field: "cc", displayName: "Jordan", emailAddress: "jordan@partner.test" },
  ],
  attachments: [{ id: "1", name: "a.pdf", size: 10, isInline: false }],
}

const model = buildReviewModel(snapshot, defaultConfig)
const display: WaitingDisplay = { subject: "Quarterly review", recipientCount: 2 }

function progressState(): ReviewState {
  return {
    ...initialReviewState(model),
    confirmedRecipients: new Set([0, 1]),
    confirmedAttachments: new Set([0]),
    bodyConfirmed: true,
  }
}

describe("review progress persistence", () => {
  it("round-trips the checked state and the countdown deadline", () => {
    const storage = new MemoryStorage()
    saveProgress("fp1", { state: progressState(), deadline: 1234 }, display, storage, 1000)

    const loaded = loadProgress(model, "fp1", storage, 1001)
    expect(loaded?.deadline).toBe(1234)
    expect([...(loaded?.state.confirmedRecipients ?? [])].sort()).toEqual([0, 1])
    expect([...(loaded?.state.confirmedAttachments ?? [])]).toEqual([0])
    expect(loaded?.state.bodyConfirmed).toBe(true)
  })

  it("restores custom ticks only for the same checklist and never resumes an incomplete review", () => {
    const storage = new MemoryStorage()
    const custom = { ...model, customChecks: ["Dates", "Quantities"] }
    const key = snapshotFingerprint(snapshot, custom)
    const state = { ...progressState(), confirmedCustomChecks: new Set([1]) }
    saveProgress(key, { state, deadline: 1234 }, display, storage, 1000)
    expect(loadProgress(custom, key, storage, 1000)).toEqual({ state, deadline: null })
    const complete = { ...state, confirmedCustomChecks: new Set([0, 1]) }
    saveProgress(key, { state: complete, deadline: 1234 }, display, storage, 1000)
    expect(loadProgress(custom, key, storage, 1000)?.deadline).toBe(1234)
    for (const changed of [
      { ...custom, customChecks: ["Dates", "Prices"] },
      { ...custom, customChecks: ["Quantities", "Dates"] },
      { ...custom, requireSubjectConfirmation: true },
      model,
    ]) {
      expect(
        loadProgress(changed, snapshotFingerprint(snapshot, changed), storage, 1000),
      ).toBeNull()
    }
  })

  it("keeps a separate slot per message, so one does not clobber another", () => {
    const storage = new MemoryStorage()
    saveProgress("a", { state: progressState(), deadline: 5000 }, display, storage, 1000)
    saveProgress("b", { state: progressState(), deadline: 6000 }, display, storage, 1000)

    expect(loadProgress(model, "a", storage, 1000)?.deadline).toBe(5000)
    expect([...(loadProgress(model, "a", storage, 1000)?.state.confirmedRecipients ?? [])]).toEqual(
      [0, 1],
    )
    expect(loadProgress(model, "b", storage, 1000)?.deadline).toBe(6000)
  })

  it("cleans out finished sends (past deadline + grace) before adding", () => {
    const storage = new MemoryStorage()
    // 'old' finished well before now; 'live' is still counting down.
    saveProgress("old", { state: progressState(), deadline: 2000 }, display, storage, 1000)
    saveProgress("live", { state: progressState(), deadline: 100_000 }, display, storage, 90_000)

    expect(loadProgress(model, "old", storage, 90_000)).toBeNull()
    expect(loadProgress(model, "live", storage, 90_000)?.deadline).toBe(100_000)
  })

  it("ignores progress saved under a different fingerprint", () => {
    const storage = new MemoryStorage()
    saveProgress("old", { state: progressState(), deadline: null }, display, storage)
    expect(loadProgress(model, "new", storage)).toBeNull()
  })

  it("returns null when nothing is stored", () => {
    expect(loadProgress(model, "fp1", new MemoryStorage())).toBeNull()
  })

  it("clears only the given message's slot", () => {
    const storage = new MemoryStorage()
    saveProgress("fp1", { state: progressState(), deadline: 1 }, display, storage, 0)
    saveProgress("fp2", { state: progressState(), deadline: 2 }, display, storage, 0)
    clearProgress("fp1", storage, 0)
    expect(loadProgress(model, "fp1", storage, 0)).toBeNull()
    expect(loadProgress(model, "fp2", storage, 0)?.deadline).toBe(2)
  })

  it("drops entries untouched past the time-to-live", () => {
    const storage = new MemoryStorage()
    saveProgress("fp1", { state: progressState(), deadline: 1 }, display, storage, 1000)
    // A day and a bit later, the abandoned entry is gone.
    const muchLater = 1000 + 25 * 60 * 60 * 1000
    expect(loadProgress(model, "fp1", storage, muchLater)).toBeNull()
  })

  it("drops malformed indices from untrusted storage", () => {
    const storage = new MemoryStorage()
    storage.setItem(
      "mail-lookout:pending-reviews",
      JSON.stringify({
        fp1: {
          fingerprint: "fp1",
          recipients: [0, "x", -1, 1.5, 2],
          attachments: "nope",
          subject: "Quarterly review",
          recipientCount: 2,
          subjectConfirmed: false,
          bodyConfirmed: false,
          deadline: null,
          updatedAt: 1000,
        },
      }),
    )
    const loaded = loadProgress(model, "fp1", storage, 1000)
    expect([...(loaded?.state.confirmedRecipients ?? [])]).toEqual([0, 2])
    expect([...(loaded?.state.confirmedAttachments ?? [])]).toEqual([])
  })
})

describe("waiting list", () => {
  it("lists only the messages counting down, soonest first, with display info", () => {
    const storage = new MemoryStorage()
    saveProgress(
      "a",
      { state: progressState(), deadline: 5000 },
      { subject: "A", recipientCount: 3 },
      storage,
      1000,
    )
    saveProgress(
      "b",
      { state: progressState(), deadline: 3000 },
      { subject: "B", recipientCount: 1 },
      storage,
      1000,
    )
    // No deadline: in review, not waiting.
    saveProgress(
      "c",
      { state: progressState(), deadline: null },
      { subject: "C", recipientCount: 9 },
      storage,
      1000,
    )

    const waiting = listWaiting(1000, storage)
    expect(waiting.map(item => item.fingerprint)).toEqual(["b", "a"])
    expect(waiting[0]).toMatchObject({ subject: "B", recipientCount: 1, deadline: 3000 })
    expect(countWaiting(1000, storage)).toBe(2)
  })

  it("can fill every slot up to the cap", () => {
    const storage = new MemoryStorage()
    for (let index = 0; index < MAX_PENDING_REVIEWS; index += 1) {
      saveProgress(
        `fp${index}`,
        { state: progressState(), deadline: 2000 + index },
        display,
        storage,
        1000,
      )
    }
    expect(countWaiting(1000, storage)).toBe(MAX_PENDING_REVIEWS)
  })
})

describe("interrupted countdowns", () => {
  it("keeps completed ticks but requires a fresh Send after the deadline", () => {
    const storage = new MemoryStorage()
    saveProgress("fp", { state: progressState(), deadline: 2000 }, display, storage, 1000)
    expect(loadProgress(model, "fp", storage, 1999)?.deadline).toBe(2000)
    for (const now of [2000, 2001, 3600000]) {
      expect(loadProgress(model, "fp", storage, now)).toEqual({
        state: progressState(),
        deadline: null,
      })
    }
    expect(countWaiting(6999, storage)).toBe(1)
    expect(countWaiting(7000, storage)).toBe(0)
  })

  it("ignores unreadable storage and malformed entries without blocking a fresh review", () => {
    const storage = new MemoryStorage()
    for (const raw of [
      "{",
      "null",
      "0",
      '{"fp":null}',
      '{"fp":{"fingerprint":"other"}}',
      '{"fp":{"fingerprint":"fp","updatedAt":3000,"deadline":9999}}',
    ]) {
      storage.setItem("mail-lookout:pending-reviews", raw)
      expect(loadProgress(model, "fp", storage, 1000)).toBeNull()
      expect(listWaiting(1000, storage)).toEqual([])
    }
    const unavailable = () => {
      throw new Error("Blocked")
    }
    const blocked = { getItem: unavailable, setItem: unavailable, removeItem: unavailable }
    expect(loadProgress(model, "fp", blocked, 1000)).toBeNull()
    expect(() =>
      saveProgress("fp", { state: progressState(), deadline: null }, display, blocked),
    ).not.toThrow()
  })
})
