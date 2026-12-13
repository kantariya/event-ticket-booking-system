import {
  CalendarDays,
  LogOut,
  Menu,
  ShieldCheck,
  Ticket,
  User,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../common/Button";

export function AppLayout() {
  const { user, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-accent/15 text-violet-200 border border-accent/30"
        : "text-text-secondary hover:text-text-primary hover:bg-bg-elevated border border-transparent"
    }`;

  const navItems = [
    { to: "/events", label: "Discover Events", icon: CalendarDays },
    { to: "/my-bookings", label: "My Bookings", icon: Ticket },
    ...(isAdmin
      ? [{ to: "/admin", label: "Admin Dashboard", icon: ShieldCheck }]
      : []),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary text-text-primary">
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-primary/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link
              to="/events"
              className="flex items-center gap-2.5 text-text-primary hover:opacity-90 transition-opacity"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-md shadow-accent/25">
                <Ticket className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight">EventHub</span>
            </Link>

            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1.5">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={navLinkClass}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-bg-secondary px-3 py-1.5">
                <User className="h-4 w-4 text-accent" aria-hidden="true" />
                <div className="leading-tight">
                  <p className="text-xs font-medium text-text-primary">{user.name}</p>
                  <p className="text-[11px] text-text-secondary">
                    {user.role === "ADMIN" ? "Administrator" : "Member"}
                  </p>
                </div>
              </div>
            ) : null}

            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Log out
            </Button>
          </div>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-primary hover:bg-bg-elevated cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileOpen ? (
          <div className="md:hidden border-t border-border-subtle bg-bg-secondary px-4 py-4 space-y-3">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
            </nav>

            {user ? (
              <div className="flex items-center justify-between pt-3 border-t border-border-subtle">
                <div className="flex items-center gap-2.5">
                  <User className="h-4 w-4 text-accent" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-text-primary">{user.name}</p>
                    <p className="text-xs text-text-secondary">{user.email}</p>
                  </div>
                </div>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Log out
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-border-subtle bg-bg-secondary/50 py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-secondary">
          <p>EventHub — Event Discovery &amp; Ticket Booking</p>
          <p>Real-time seat availability &amp; instant reservations</p>
        </div>
      </footer>
    </div>
  );
}
