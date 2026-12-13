import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../components/common/Button";
import { FormField } from "../../components/common/FormField";
import { Input } from "../../components/common/Input";
import { PasswordInput } from "../../components/common/PasswordInput";
import { AuthLayout } from "../../components/layout/AuthLayout";
import { useAuth } from "../../hooks/useAuth";
import { ApiError } from "../../services/apiClient";

interface LocationState {
  from?: { pathname?: string; search?: string };
  registeredMessage?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { login, sessionNotice, clearSessionNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const errors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address";
    }
    if (!password) {
      errors.password = "Password is required";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) {
      return;
    }

    setSubmitError(null);
    clearSessionNotice();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      const fromPath = state?.from?.pathname
        ? `${state.from.pathname}${state.from.search ?? ""}`
        : null;

      if (fromPath && (user.role === "ADMIN" || !fromPath.startsWith("/admin"))) {
        navigate(fromPath, { replace: true });
      } else {
        navigate(user.role === "ADMIN" ? "/admin" : "/events", { replace: true });
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Unable to sign in right now. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to browse upcoming events and manage your tickets."
    >
      {state?.registeredMessage ? (
        <div
          role="status"
          className="mb-4 rounded-xl border border-success/40 bg-success/10 px-4 py-3 text-sm text-success"
        >
          {state.registeredMessage}
        </div>
      ) : null}

      {sessionNotice ? (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-warning"
        >
          {sessionNotice}
        </div>
      ) : null}

      {submitError ? (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-error/40 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {submitError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="login-email"
          label="Email"
          error={fieldErrors.email}
          required
        >
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            hasError={Boolean(fieldErrors.email)}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
          />
        </FormField>

        <FormField
          id="login-password"
          label="Password"
          error={fieldErrors.password}
          required
        >
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            hasError={Boolean(fieldErrors.password)}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
          />
        </FormField>

        <Button
          type="submit"
          size="lg"
          loading={submitting}
          className="w-full mt-2"
        >
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          className="font-medium text-accent hover:text-accent-hover transition-colors"
        >
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}
