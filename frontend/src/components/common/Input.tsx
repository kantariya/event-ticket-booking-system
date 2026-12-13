import { forwardRef, type InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { hasError = false, className = "", ...rest },
  ref
) {
  return (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`w-full h-10 rounded-lg bg-bg-secondary px-3 text-sm text-text-primary placeholder:text-zinc-500 border transition-colors focus:outline-none focus:ring-2 focus:ring-accent/60 ${
        hasError
          ? "border-error focus:border-error focus:ring-error/40"
          : "border-border-subtle focus:border-accent"
      } disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...rest}
    />
  );
});
