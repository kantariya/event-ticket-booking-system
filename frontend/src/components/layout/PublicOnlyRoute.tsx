import type { ReactNode } from "react";

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
