/**
 * Auth API Functions (magic-link sign-in)
 */

import { apiGet, apiPost } from "./client";
import type { AuthUser, VerifyResponse } from "@/types/api";

/** Ask the API to email a sign-in link; `returnTo` (a same-site path) is where the link brings the shopper back to. */
export async function requestMagicLink(
  email: string,
  returnTo?: string | null,
): Promise<void> {
  await apiPost<{ message: string }>("/api/auth/magic-link", {
    email,
    ...(returnTo && { returnTo }),
  });
}

/**
 * Exchange the emailed token for a session.
 * `anonymousUserId` hands the browser's anonymous search history to the account.
 */
export async function verifyMagicLink(
  token: string,
  anonymousUserId?: string,
): Promise<VerifyResponse> {
  return apiPost<VerifyResponse>("/api/auth/verify", {
    token,
    ...(anonymousUserId && { anonymousUserId }),
  });
}

/** Who the current session belongs to (the session token is added by the client). */
export async function getCurrentUser(): Promise<AuthUser> {
  const res = await apiGet<{ user: AuthUser }>("/api/auth/me");
  return res.user;
}

/** End the session on the server. */
export async function signOutRequest(): Promise<void> {
  await apiPost<unknown>("/api/auth/sign-out", {});
}
