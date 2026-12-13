import type { ReactNode } from "react";
import type { LoginRequest, SafeUser } from "../types/api";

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

export function AuthProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useAuthContext(): AuthContextValue {
  throw new Error("AuthProvider not initialized");
}
