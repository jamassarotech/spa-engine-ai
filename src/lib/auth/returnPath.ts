/**
 * The page a shopper signed in from. Only same-site paths are accepted; another site or a
 * non-path value is ignored so the shopper lands on the default page. The query string and
 * fragment are kept when the path part passes every check.
 *
 * Mirrors the API's rule (ai-engine-api, src/utils/returnPath.js). Both are tested against the same
 * case list: scripts/return-path-cases.json here (`npm run test:return-path`), tests/fixtures/return-path-cases.json
 * there. Change them together.
 */

export const DEFAULT_RETURN_PATH = "/";
const MAX_LENGTH = 500;
// Percent-encoded control characters, "/", "\" and "." in the path decode into "//", "\" or dot segments
// after validation, so they are never accepted there.
const ENCODED_TRICKS = /%(0[0-9a-f]|1[0-9a-f]|7f|2f|5c|2e)/i;

/** The path if it is a safe same-site path (not an auth page), otherwise null. */
export function safeReturnPath(value: string | null | undefined): string | null {
  if (!value || value.length > MAX_LENGTH) return null;
  if (value[0] !== "/" || value[1] === "/" || value[1] === "\\") return null;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return null;
  const path = value.split(/[?#]/, 1)[0];
  if (ENCODED_TRICKS.test(path)) return null;
  if (path.includes("//") || path.split("/").some((segment) => segment === "." || segment === "..")) return null;
  if (/^\/auth(\/|$)/i.test(path)) return null;
  return value;
}

/** Sign-in page link that brings the shopper back to `path` afterwards. */
export function signInHref(path: string | null | undefined): string {
  const next = safeReturnPath(path);
  return next ? `/auth/signin?next=${encodeURIComponent(next)}` : "/auth/signin";
}
