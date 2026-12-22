"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { safeReturnPath } from "@/lib/auth/returnPath";
import { requestMagicLink } from "@/lib/api/auth";
import { Card } from "@/components/ui/Card";

export function SignInForm() {
  const returnTo = safeReturnPath(useSearchParams().get("next"));
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim();
    if (!address || isSending) return;

    setIsSending(true);
    setError(null);
    try {
      await requestMagicLink(address, returnTo);
      setSentTo(address);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not send the link. Try again.",
      );
    } finally {
      setIsSending(false);
    }
  }

  if (sentTo) {
    return (
      <Card className="max-w-md w-full text-center">
        <h1 className="text-section-title font-semibold text-primary mb-3">
          Check your email
        </h1>
        <p className="text-secondary mb-4">
          We sent a sign-in link to <strong>{sentTo}</strong>. It works once and
          expires soon.
        </p>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className="text-sm text-accent hover:underline"
        >
          Use a different email
        </button>
      </Card>
    );
  }

  return (
    <Card className="max-w-md w-full">
      <h1 className="text-section-title font-semibold text-primary mb-2">
        Sign in
      </h1>
      <p className="text-secondary mb-6">
        No password. Enter your email and we will send you a link.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-primary" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
        />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={isSending}
          className="w-full bg-accent text-white px-6 py-3 rounded-xl font-medium hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSending ? "Sending..." : "Email me a link"}
        </button>
      </form>
    </Card>
  );
}
