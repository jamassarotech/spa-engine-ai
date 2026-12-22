/**
 * Session token storage.
 * The API is on a different origin, so the session is an opaque token kept in
 * localStorage and sent as `Authorization: Bearer <token>`.
 */

const SESSION_KEY = "spa_session_token";
const CHANGE_EVENT = "spa-session-change";

function canUseStorage(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

export function getSessionToken(): string | null {
  if (!canUseStorage()) return null;
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSessionToken(token: string): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(SESSION_KEY, token);
  } catch (error) {
    console.error("Failed to store session:", error);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function clearSessionToken(): void {
  if (!canUseStorage()) return;
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.error("Failed to clear session:", error);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Calls back when the session changes in this tab or another one. */
export function onSessionChange(callback: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SESSION_KEY) callback();
  };
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}
