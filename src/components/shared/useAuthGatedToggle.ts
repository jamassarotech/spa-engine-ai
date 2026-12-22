"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";

interface Options {
  /** Whether the signed-in shopper currently has the thing on (saved, tracked...). */
  load: () => Promise<boolean>;
  /** Switch it on or off on the server. */
  set: (next: boolean) => Promise<void>;
  /** Identity of the thing, so the state is loaded again when it changes. */
  resource: string;
  errorMessage: string;
}

/**
 * Shared behaviour of Save and Track buttons: nothing is known until the shopper is signed in,
 * then the current state is loaded once per resource; toggling is guarded against double clicks
 * and reports failures. Anonymous shoppers get `user === null` and are sent to sign in.
 */
export function useAuthGatedToggle({ load, set, resource, errorMessage }: Options) {
  const { user, isLoading } = useAuth();
  const [active, setActive] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    if (!user) {
      setActive(null);
      return;
    }
    let cancelled = false;
    loadRef
      .current()
      .then((value) => {
        if (!cancelled) setActive(value);
      })
      .catch(() => {
        if (!cancelled) setActive(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, resource]);

  async function toggle() {
    setPending(true);
    setError(null);
    try {
      const next = !active;
      await set(next);
      setActive(next);
    } catch {
      setError(errorMessage);
    } finally {
      setPending(false);
    }
  }

  return { user, isLoading, active, pending, error, toggle };
}
