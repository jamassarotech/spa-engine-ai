"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { getCurrentUser, signOutRequest } from "@/lib/api/auth";
import {
  clearSessionToken,
  getSessionToken,
  onSessionChange,
} from "@/lib/auth/session";
import { APIClientError } from "@/lib/api/client";
import type { AuthUser } from "@/types/api";

interface AuthState {
  /** The signed-in account, or null when anonymous */
  user: AuthUser | null;
  /** True until the first session check has finished */
  isLoading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  isLoading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getSessionToken()) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      setUser(await getCurrentUser());
    } catch (error) {
      // An expired or revoked session is dropped; a network blip keeps it
      if (error instanceof APIClientError && error.statusCode === 401) {
        clearSessionToken();
      }
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    return onSessionChange(refresh);
  }, [refresh]);

  const signOut = useCallback(async () => {
    try {
      await signOutRequest();
    } catch (error) {
      console.error("Sign-out request failed:", error);
    } finally {
      // Always forget the session locally, even if the server could not be reached
      clearSessionToken();
    }
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, signOut }),
    [user, isLoading, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
