/**
 * The page a shopper signed in from. Only same-site paths are accepted; another site or a
 * non-path value is ignored so the shopper lands on the default page. Mirrors the API's rule.
 */

export const DEFAULT_RETURN_PATH = "/";
const MAX_LENGTH = 500;

/** The path if it is a safe same-site path (not an auth page), otherwise null. */
export function safeReturnPath(value: string | null | undefined): string | null {
  if (!value || value.length > MAX_LENGTH) return null;
  if (value[0] !== "/" || value[1] === "/" || value[1] === "\\") return null;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return null;
  if (/^\/auth(\/|\?|#|$)/.test(value)) return null;
  return value;
}

/** Sign-in page link that brings the shopper back to `path` afterwards. */
export function signInHref(path: string | null | undefined): string {
  const next = safeReturnPath(path);
  return next ? `/auth/signin?next=${encodeURIComponent(next)}` : "/auth/signin";
}
