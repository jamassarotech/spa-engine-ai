"use client";

import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { useSignInHref } from "./useSignInHref";

/** Sign in link, or the account email with a sign-out button. */
export function HeaderAuth() {
  const { user, isLoading, signOut } = useAuth();
  const signInHref = useSignInHref();

  if (isLoading) return <span className="h-8 w-20" aria-hidden="true" />;

  if (!user) {
    return (
      <Link
        href={signInHref}
        className="text-sm font-medium text-primary hover:text-accent transition-colors"
      >
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="hidden sm:inline text-secondary" title="Signed in">
        {user.email}
      </span>
      <Link
        href="/tracked"
        className="font-medium text-primary hover:text-accent transition-colors"
      >
        Tracked prices
      </Link>
      <Link
        href="/saved"
        className="font-medium text-primary hover:text-accent transition-colors"
      >
        Saved
      </Link>
      <button
        type="button"
        onClick={signOut}
        className="font-medium text-primary hover:text-accent transition-colors"
      >
        Sign out
      </button>
    </div>
  );
}
