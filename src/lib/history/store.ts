import type { CallTypeId } from "@/config/prompts";

export interface StoredMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  hasImage?: boolean;
  createdAt: number;
}

export interface StoredSession {
  id: string;
  title: string;
  callType: CallTypeId;
  profileContext: string;
  secondaryContext: string;
  messages: StoredMessage[];
  updatedAt: number;
}

const DB_NAME = "qwhisper-browser-history";
const DB_VERSION = 1;
const STORE_NAME = "sessions";
const SESSION_LIMIT = 40;
const FALLBACK_STORAGE_KEY = "qwhisper-browser-sessions-v1";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("by_updated", "updatedAt", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

function readFallback(): StoredSession[] {
  try {
    const raw = localStorage.getItem(FALLBACK_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredSession[]) : [];
  } catch {
    return [];
  }
}

function writeFallback(sessions: StoredSession[]): void {
  try {
    localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(sessions.slice(0, SESSION_LIMIT)));
  } catch {
    // ignore quota errors
  }
}

export async function listSessions(): Promise<StoredSession[]> {
  if (typeof window === "undefined") return [];
  try {
    const db = await openDb();
    return await new Promise<StoredSession[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result as StoredSession[]) || [];
        rows.sort((a, b) => b.updatedAt - a.updatedAt);
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readFallback().sort((a, b) => b.updatedAt - a.updatedAt);
  }
}

export async function getSession(id: string): Promise<StoredSession | null> {
  if (typeof window === "undefined") return null;
  try {
    const db = await openDb();
    return await new Promise<StoredSession | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as StoredSession) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readFallback().find((s) => s.id === id) ?? null;
  }
}

export async function saveSession(session: StoredSession): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(session);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = readFallback().filter((s) => s.id !== session.id);
    writeFallback([session, ...existing]);
  }
}

export async function deleteSession(id: string): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    writeFallback(readFallback().filter((s) => s.id !== id));
  }
}
