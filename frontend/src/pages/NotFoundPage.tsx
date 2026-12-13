import { Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/common/Button";
import { useAuth } from "../hooks/useAuth";

export function NotFoundPage() {
  const { isAuthenticated } = useAuth();

  return (
    <main className="min-h-screen bg-bg-primary text-text-primary flex items-center justify-center p-6">
      <div className="max-w-md text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border-subtle bg-bg-card text-accent">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">
          404
        </p>
        <h1 className="text-2xl font-bold tracking-tight">Page not found</h1>
        <p className="text-sm text-text-secondary">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2">
          <Link to={isAuthenticated ? "/events" : "/login"}>
            <Button>{isAuthenticated ? "Back to Events" : "Go to Login"}</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
