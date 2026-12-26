/// <reference types="office-js" />

/**
 * Read and write the user's settings in Outlook roaming settings.
 *
 * Roaming settings are stored per add-in, per user, in the mailbox, so
 * they follow the user across devices — unlike browser storage, which is
 * per device. The send handler and the review pane read the effective
 * config here; the Settings pane writes it.
 *
 * Caveat (by design in Outlook): roaming settings are a snapshot loaded
 * when the runtime initializes. A change saved in the Settings pane is
 * picked up by the next fresh runtime — the next send, or the next time
 * a pane opens — not by an already-loaded runtime mid-session.
 */

import { applySettings, normalizeSettings, settingsFromConfig } from "../config/settings"
import type { UserSettings } from "../config/settings"
import { defaultConfig } from "../config/defaults"
import type { Config } from "../config/types"

// The same list drives loading, saving and resetting. Other roaming values
// such as first-run completion belong to their own features.
const settingKeys = Object.keys(settingsFromConfig(defaultConfig)) as (keyof UserSettings)[]

/** The roaming settings bag, or undefined where it isn't available. */
function roaming(): Office.RoamingSettings | undefined {
  return typeof Office !== "undefined" ? Office.context?.roamingSettings : undefined
}

/** A failed read must not silently drop mandatory checks on the send path. */
export function loadConfig(): Config {
  const settings = roaming()
  if (!settings) {
    return defaultConfig
  }
  return applySettings(Object.fromEntries(settingKeys.map(key => [key, settings.get(key)])))
}

/** The effective settings to show in the Settings pane. */
export function currentSettings(): UserSettings {
  return settingsFromConfig(loadConfig())
}

function writeSettings(settings: UserSettings | null, callback: (ok: boolean) => void): void {
  // set/remove mutate Office's in-memory snapshot immediately. Roll back only
  // our keys if sync fails so a later save cannot publish a rejected change.
  const undo: Array<() => void> = []
  let finished = false
  const finish = (ok: boolean): void => {
    if (finished) {
      return
    }
    finished = true
    if (!ok) {
      for (const restore of undo.reverse()) {
        try {
          restore()
        } catch {
          // The store may still be over quota. Restore the remaining keys.
        }
      }
    }
    callback(ok)
  }

  try {
    const store = roaming()
    if (!store) {
      finish(false)
      return
    }
    const clean = settings && normalizeSettings(settings)
    for (const key of settingKeys) {
      const previous = store.get(key)
      undo.push(() => {
        if (previous === undefined) {
          store.remove(key)
        } else {
          store.set(key, previous)
        }
      })
      if (clean) {
        store.set(key, clean[key])
      } else {
        store.remove(key)
      }
    }
    store.saveAsync(result => finish(result.status === Office.AsyncResultStatus.Succeeded))
  } catch {
    finish(false)
  }
}

/** Persist the user's settings. The callback reports success. */
export function saveSettings(settings: UserSettings, callback: (ok: boolean) => void): void {
  writeSettings(settings, callback)
}

/** Remove the saved settings so the defaults apply again. */
export function clearSettings(callback: (ok: boolean) => void): void {
  writeSettings(null, callback)
}
