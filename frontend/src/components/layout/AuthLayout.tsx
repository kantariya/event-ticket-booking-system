import { CalendarCheck2, ShieldCheck, Sparkles, Ticket } from "lucide-react";
import type { ReactNode } from "react";

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary grid lg:grid-cols-2">
      <aside className="hidden lg:flex flex-col justify-between relative overflow-hidden border-r border-border-subtle bg-bg-secondary p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-accent/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl"
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white shadow-lg shadow-accent/25">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-xl font-bold tracking-tight">EventHub</span>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-violet-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Live Experiences &amp; Instant Reservations
          </div>

          <h2 className="text-4xl font-bold tracking-tight leading-tight">
            Reserve your seat at concerts, conferences &amp; live shows.
          </h2>
          <p className="text-base text-text-secondary leading-relaxed">
            Browse upcoming events with real-time seat availability, filter by
            date or price, and manage your bookings in one place.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-text-secondary">
            <li className="flex items-center gap-3">
              <CalendarCheck2 className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
              Instant seat reservation with transparent ticket pricing
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
              Flexible pre-event booking cancellation &amp; history tracking
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-zinc-500">
          EventHub Ticket Booking Platform
        </p>
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex lg:hidden items-center justify-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white">
              <Ticket className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-tight">EventHub</span>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-bg-card p-6 sm:p-8 shadow-xl">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-text-primary">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-text-secondary">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
