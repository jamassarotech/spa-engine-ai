"use client";

import { usePathname } from "next/navigation";
import { signInHref } from "@/lib/auth/returnPath";

/** Link to sign in that returns the shopper to the page they are on. */
export function useSignInHref(): string {
  return signInHref(usePathname());
}
