/**
 * Small persistence adapter used by the CommerceProvider for the shopping bag,
 * wishlist and recently viewed products.
 *
 * Everything is namespaced and versioned. Components never read localStorage
 * directly, so a backend can be swapped in here later without touching the UI.
 */
export interface StorageAdapter {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}

const PREFIX = "kartoza.v1";

export const storageKeys = {
  cart: `${PREFIX}.cart`,
  wishlist: `${PREFIX}.wishlist`,
  recentlyViewed: `${PREFIX}.recentlyViewed`,
} as const;

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    const probe = "__kartoza_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}

/** localStorage when available, with a safe no-op fallback (private mode, SSR). */
export const localStore: StorageAdapter = {
  get<T>(key: string): T | null {
    const storage = getStorage();
    if (!storage) return null;
    try {
      const raw = storage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  set<T>(key: string, value: T): void {
    const storage = getStorage();
    if (!storage) return;
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {
      // Quota exceeded or storage disabled: keep working for this session.
    }
  },
  remove(key: string): void {
    const storage = getStorage();
    if (!storage) return;
    try {
      storage.removeItem(key);
    } catch {
      // Ignore blocked storage.
    }
  },
};
