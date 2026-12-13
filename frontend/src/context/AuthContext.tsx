import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { configureApiClient } from "../services/apiClient";
import { loginUser } from "../services/authService";
import type { LoginRequest, SafeUser } from "../types/api";

const SESSION_STORAGE_KEY = "eventhub_session";

interface StoredSession {
  token: string;
  user: SafeUser;
}

export interface AuthContextValue {
  user: SafeUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  sessionNotice: string | null;
  clearSessionNotice: () => void;
  login: (credentials: LoginRequest) => Promise<SafeUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function decodeJwtExpMs(token: string): number | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || !parts[1]) {
      return null;
    }
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const expMs = decodeJwtExpMs(token);
  if (expMs === null) {
    return true;
  }
  return expMs <= Date.now();
}

function readStoredSession(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (
      typeof parsed.token !== "string" ||
      !parsed.user ||
      typeof parsed.user.id !== "string" ||
      (parsed.user.role !== "USER" && parsed.user.role !== "ADMIN")
    ) {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    if (isTokenExpired(parsed.token)) {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return { token: parsed.token, user: parsed.user };
  } catch {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(() =>
    readStoredSession()
  );
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const tokenRef = useRef<string | null>(session?.token ?? null);
  tokenRef.current = session?.token ?? null;

  const clearSession = useCallback((notice?: string) => {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    tokenRef.current = null;
    setSession(null);
    setSessionNotice(notice ?? null);
  }, []);

  const handleUnauthorized = useCallback(() => {
    clearSession("Your session has expired. Please sign in again.");
  }, [clearSession]);

  configureApiClient({
    getToken: () => tokenRef.current,
    onUnauthorized: handleUnauthorized,
  });

  useEffect(() => {
    if (!session?.token) {
      return;
    }
    const expMs = decodeJwtExpMs(session.token);
    if (expMs === null) {
      clearSession();
      return;
    }
    const remainingMs = expMs - Date.now();
    if (remainingMs <= 0) {
      clearSession("Your session has expired. Please sign in again.");
      return;
    }

    // Clamp setTimeout delay below 32-bit signed max to avoid immediate firing.
    const maxDelay = 2_147_483_647;
    if (remainingMs <= maxDelay) {
      const timer = window.setTimeout(() => {
        clearSession("Your session has expired. Please sign in again.");
      }, remainingMs);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [session?.token, clearSession]);

  const login = useCallback(async (credentials: LoginRequest): Promise<SafeUser> => {
    const result = await loginUser(credentials);
    const nextSession: StoredSession = {
      token: result.token,
      user: result.user,
    };
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    tokenRef.current = result.token;
    setSession(nextSession);
    setSessionNotice(null);
    return result.user;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session?.token && session?.user),
      isAdmin: session?.user.role === "ADMIN",
      sessionNotice,
      clearSessionNotice,
      login,
      logout,
    }),
    [session, sessionNotice, clearSessionNotice, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
