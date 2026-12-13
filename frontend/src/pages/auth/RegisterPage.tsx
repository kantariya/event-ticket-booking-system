import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../../components/common/Button";
import { FormField } from "../../components/common/FormField";
import { Input } from "../../components/common/Input";
import { PasswordInput } from "../../components/common/PasswordInput";
import { AuthLayout } from "../../components/layout/AuthLayout";
import { ApiError } from "../../services/apiClient";
import { registerUser } from "../../services/authService";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const errors: typeof fieldErrors = {};
    if (!name.trim()) {
      errors.name = "Full name is required";
    }
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      errors.email = "Please enter a valid email address";
    }
    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match";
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
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    try {
      await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      navigate("/login", {
        replace: true,
        state: {
          registeredMessage: "Account created successfully. Please sign in.",
        },
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Unable to create account right now. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join EventHub to discover upcoming events and book tickets."
    >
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
          id="register-name"
          label="Full name"
          error={fieldErrors.name}
          required
        >
          <Input
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="Alex Morgan"
            value={name}
            hasError={Boolean(fieldErrors.name)}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) {
                setFieldErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
          />
        </FormField>

        <FormField
          id="register-email"
          label="Email"
          error={fieldErrors.email}
          required
        >
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="alex@example.com"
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
          id="register-password"
          label="Password"
          hint="Minimum 6 characters"
          error={fieldErrors.password}
          required
        >
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            placeholder="Create a password"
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

        <FormField
          id="register-confirm-password"
          label="Confirm password"
          error={fieldErrors.confirmPassword}
          required
        >
          <PasswordInput
            id="register-confirm-password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            hasError={Boolean(fieldErrors.confirmPassword)}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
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
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium text-accent hover:text-accent-hover transition-colors"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
