"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { inputClass, SubmitButton } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";

function loginErrorMessage(code: string | undefined) {
  switch (code) {
    case "invalid_credentials":
      return "Incorrect email or password.";
    case "email_not_confirmed":
      return "Confirm your email address before signing in.";
    case "over_request_rate_limit":
      return "Too many attempts. Wait a moment and try again.";
    default:
      return "Could not sign in. Check your connection and try again.";
  }
}

export default function LoginPage() {
  const auth = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (auth.status === "signedIn") router.replace("/dashboard");
  }, [auth.status, router]);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    setSubmitting(true);
    try {
      const { error } = await getSupabase().auth.signInWithPassword({
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      });
      if (error) setError(loginErrorMessage(error.code));
    } catch {
      setError(loginErrorMessage(undefined));
    } finally {
      setSubmitting(false);
    }
  }

  if (auth.status !== "signedOut") {
    return (
      <p role="status" className="m-auto">
        Loading…
      </p>
    );
  }

  return (
    <main className="aurora flex flex-1 flex-col items-center justify-center gap-10 px-5 py-16">
      <h1 className="text-center text-4xl tracking-[-0.02em] sm:text-6xl">Productivity Workspace</h1>
      <form method="post" onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-5 border border-line bg-surface p-6">
        <h2 className="text-2xl tracking-[-0.015em]">Sign in</h2>
        <label className="flex flex-col gap-1">
          Email
          <input name="email" type="email" autoComplete="email" required className={inputClass} />
        </label>
        <label className="flex flex-col gap-1">
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={inputClass}
          />
        </label>
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        <SubmitButton disabled={submitting}>{submitting ? "Signing in…" : "Sign in"}</SubmitButton>
      </form>
    </main>
  );
}
