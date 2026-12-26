export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">

// Accessing the localStorage property itself can throw in an embedded pane.
// Defer that access until the caller's guarded read/write.
export const browserStorage: StorageLike = {
  getItem: key => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
  removeItem: key => window.localStorage.removeItem(key),
}
