// Where the app keeps everything: on the device, until "Recomeçar com os dados de exemplo"
// (fonte da verdade, seção 8, "Onde os dados ficam"). There is no database.

/** Where the state is kept for the banco de teste (Etapa F1: each banco has its own, `stateKeyOf`). */
export const STATE_KEY = "zupt:estado";

/** The part of the browser storage the app uses (so the tests can pass a stand-in). */
export type KeyStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** The device storage (kept after the app or the browser is closed), or null when blocked. */
export function deviceStore(): KeyStore | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** The tab storage the app used up to Etapa 8, or null when blocked. */
export function tabStore(): KeyStore | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * The saved text. The first time after Etapa 9 there is nothing on the device yet:
 * what the tab kept is moved to the device, so nobody loses what they already did.
 */
export function loadSaved(
  device: KeyStore | null,
  tab: KeyStore | null,
  key = STATE_KEY,
): string | null {
  try {
    const kept = device?.getItem(key) ?? null;
    if (kept !== null) return kept;
    const old = tab?.getItem(key) ?? null;
    if (old !== null && device) {
      device.setItem(key, old);
      tab?.removeItem(key);
    }
    return old;
  } catch {
    return null;
  }
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value !== null && typeof value === "object") {
    const object = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.keys(object)
        .sort()
        .map((key) => [key, sortKeys(object[key])]),
    );
  }
  return value;
}

/**
 * The same data always gives the same text, whatever the order of the fields.
 * Two open tabs then stop as soon as they hold the same data (no endless back and forth).
 */
export function stableText(value: unknown) {
  return JSON.stringify(sortKeys(value));
}

/** Saves on the device; returns false when the device storage is blocked or full. */
export function saveSaved(device: KeyStore | null, value: unknown, key = STATE_KEY) {
  if (!device) return false;
  try {
    const text = stableText(value);
    // Writing the same text again would wake the other tabs for nothing.
    if (device.getItem(key) !== text) device.setItem(key, text);
    return true;
  } catch {
    return false;
  }
}

const ROOM_KEY = "zupt:espaco";

/**
 * Whether the device still has room for this text next to what is already kept. It writes
 * the text under a test name and takes it out again. When the device storage is blocked,
 * everything lasts until the page is reloaded, so there is always room.
 */
export function roomFor(device: KeyStore | null, text: string) {
  if (!device) return true;
  try {
    device.setItem(ROOM_KEY, text);
    device.removeItem(ROOM_KEY);
    return true;
  } catch {
    try {
      device.removeItem(ROOM_KEY);
    } catch {
      // Nothing was written.
    }
    return false;
  }
}
