"use client";

import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { headerLinkClass } from "./headerLinkClass";
import { useSignInHref } from "./useSignInHref";

/** Sign in link, or the account email with a sign-out button. `themed` reads colours from the surrounding Category theme. */
export function HeaderAuth({ themed = false }: { themed?: boolean }) {
  const { user, isLoading, signOut } = useAuth();
  const signInHref = useSignInHref();

  const link = headerLinkClass(themed);

  if (isLoading) return <span className="h-8 w-20" aria-hidden="true" />;

  if (!user) {
    return (
      <Link
        href={signInHref}
        className={`text-sm ${link}`}
      >
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className={`hidden sm:inline ${themed ? "text-[color:var(--cat-muted)]" : "text-secondary"}`} title="Signed in">
        {user.email}
      </span>
      <Link
        href="/tracked"
        className={link}
      >
        Tracked prices
      </Link>
      <Link
        href="/saved"
        className={link}
      >
        Saved
      </Link>
      <button
        type="button"
        onClick={signOut}
        className={link}
      >
        Sign out
      </button>
    </div>
  );
}
