"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { verifyMagicLink } from "@/lib/api/auth";
import { DEFAULT_RETURN_PATH, safeReturnPath } from "@/lib/auth/returnPath";
import { setSessionToken } from "@/lib/auth/session";
import { clearUserId, hasUserId, getUserId } from "@/lib/utils/userId";
import { Card } from "@/components/ui/Card";

/** Completes sign-in: exchanges the emailed token for a session and hands over the anonymous history. */
export function VerifyClient() {
  const params = useSearchParams();
  const token = params.get("token");
  const returnTo = safeReturnPath(params.get("next")) ?? DEFAULT_RETURN_PATH;
  const router = useRouter();
  const [error, setError] = useState<string | null>(
    token ? null : "This sign-in link is missing its token.",
  );
  // The link is single-use: guard against React strict-mode double effects
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;

    async function complete(linkToken: string) {
      try {
        const anonymousUserId = hasUserId() ? getUserId() : undefined;
        const { sessionToken } = await verifyMagicLink(
          linkToken,
          anonymousUserId,
        );
        setSessionToken(sessionToken);
        // The history now belongs to the account; a new anonymous id starts after sign-out
        clearUserId();
        router.replace(returnTo);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not sign you in. Request a new link.",
        );
      }
    }
    complete(token);
  }, [token, returnTo, router]);

  if (error) {
    return (
      <Card className="max-w-md w-full text-center">
        <h1 className="text-section-title font-semibold text-primary mb-3">
          Sign-in failed
        </h1>
        <p role="alert" className="text-secondary mb-4">
          {error}
        </p>
        <Link href="/auth/signin" className="text-accent hover:underline">
          Request a new link
        </Link>
      </Card>
    );
  }

  return (
    <Card className="max-w-md w-full text-center">
      <p className="text-secondary" role="status">
        Signing you in...
      </p>
    </Card>
  );
}
