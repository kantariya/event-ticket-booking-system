import type { SelectHTMLAttributes } from "react";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export function Select({
  hasError = false,
  className = "",
  children,
  ...rest
}: SelectProps) {
  return (
    <select
      aria-invalid={hasError || undefined}
      className={`w-full h-10 rounded-lg bg-bg-secondary px-3 text-sm text-text-primary border transition-colors focus:outline-none focus:ring-2 focus:ring-accent/60 ${
        hasError
          ? "border-error focus:border-error focus:ring-error/40"
          : "border-border-subtle focus:border-accent"
      } disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {children}
    </select>
  );
}
