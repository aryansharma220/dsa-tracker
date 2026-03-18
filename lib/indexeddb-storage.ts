import { createStore, del, get, set } from "idb-keyval";
import type { StateStorage } from "zustand/middleware";

const store = createStore("dsa-tracker", "zustand");

function canUseIndexedDB(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

export const indexedDBStorage: StateStorage = {
  getItem: async (name) => {
    if (!canUseIndexedDB()) {
      return typeof localStorage !== "undefined" ? localStorage.getItem(name) : null;
    }

    const idbValue = await get<string | null>(name, store);
    if (typeof idbValue === "string") {
      return idbValue;
    }

    const legacyValue = localStorage.getItem(name);
    if (legacyValue) {
      await set(name, legacyValue, store);
      return legacyValue;
    }

    return null;
  },
  setItem: async (name, value) => {
    if (!canUseIndexedDB()) {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(name, value);
      }
      return;
    }

    await set(name, value, store);
  },
  removeItem: async (name) => {
    if (!canUseIndexedDB()) {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(name);
      }
      return;
    }

    await del(name, store);
    localStorage.removeItem(name);
  },
};
