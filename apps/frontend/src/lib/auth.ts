type TokenListener = (token: string | null) => void;

const TOKEN_KEY = "jam_token";
let memoryToken: string | null = null;
const listeners = new Set<TokenListener>();

const getStorage = () => {
  try {
    if (typeof globalThis !== "undefined" && "localStorage" in globalThis) {
      return (globalThis as any).localStorage as Storage;
    }
  } catch {
    // ignore
  }
  return null;
};

const storage = getStorage();

// Initialize token from storage when available
if (storage) {
  const stored = storage.getItem(TOKEN_KEY);
  if (stored) memoryToken = stored;
}

const notify = () => {
  listeners.forEach((fn) => fn(memoryToken));
};

export function getToken() {
  return memoryToken;
}

export function setToken(token: string | null) {
  memoryToken = token;
  try {
    if (!token) {
      storage?.removeItem(TOKEN_KEY);
    } else {
      storage?.setItem(TOKEN_KEY, token);
    }
  } catch {
    // ignore storage errors
  }
  notify();
}

export const clearToken = () => setToken(null);

export function onTokenChange(listener: TokenListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
