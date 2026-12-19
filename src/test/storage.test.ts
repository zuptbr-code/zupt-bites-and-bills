import { describe, expect, it } from "vitest";

import { STATE_KEY, loadSaved, saveSaved, stableText, type KeyStore } from "@/lib/storage";

/** A stand-in for the browser storage that also counts the writes. */
function fakeStore(start: Record<string, string> = {}) {
  const data = new Map(Object.entries(start));
  let writes = 0;
  const store: KeyStore = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      writes++;
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
  return { store, data, writes: () => writes };
}

describe("onde os dados ficam (Etapa 9)", () => {
  it("reads what the device keeps", () => {
    const device = fakeStore({ [STATE_KEY]: "aparelho" });
    const tab = fakeStore({ [STATE_KEY]: "aba" });
    expect(loadSaved(device.store, tab.store)).toBe("aparelho");
    expect(tab.data.get(STATE_KEY)).toBe("aba");
  });

  it("moves what the tab kept to the device the first time, so nothing is lost", () => {
    const device = fakeStore();
    const tab = fakeStore({ [STATE_KEY]: "aba" });
    expect(loadSaved(device.store, tab.store)).toBe("aba");
    expect(device.data.get(STATE_KEY)).toBe("aba");
    expect(tab.data.has(STATE_KEY)).toBe(false);
  });

  it("starts from the examples when nothing was saved or the storage is blocked", () => {
    expect(loadSaved(fakeStore().store, fakeStore().store)).toBeNull();
    expect(loadSaved(null, null)).toBeNull();
    const broken: KeyStore = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {},
      removeItem: () => {},
    };
    expect(loadSaved(broken, broken)).toBeNull();
  });

  it("writes the same text for the same data, whatever the order of the fields", () => {
    expect(stableText({ b: 1, a: { d: [2, { f: 1, e: 0 }], c: "x" } })).toBe(
      stableText({ a: { c: "x", d: [2, { e: 0, f: 1 }] }, b: 1 }),
    );
    expect(JSON.parse(stableText({ b: 1, a: 2 }))).toEqual({ a: 2, b: 1 });
  });

  it("does not write again when nothing changed (the other tabs are not woken up)", () => {
    const device = fakeStore();
    expect(saveSaved(device.store, { cart: 1, orders: [] })).toBe(true);
    expect(saveSaved(device.store, { orders: [], cart: 1 })).toBe(true);
    expect(device.writes()).toBe(1);
    expect(saveSaved(device.store, { cart: 2, orders: [] })).toBe(true);
    expect(device.writes()).toBe(2);
  });

  it("tells when the device storage is blocked or full", () => {
    expect(saveSaved(null, {})).toBe(false);
    const full: KeyStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error("full");
      },
      removeItem: () => {},
    };
    expect(saveSaved(full, { a: 1 })).toBe(false);
  });
});
