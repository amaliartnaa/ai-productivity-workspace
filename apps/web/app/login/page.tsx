"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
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

  const inputClass =
    "rounded-md border border-zinc-400 bg-transparent px-3 py-2 dark:border-zinc-600";

  return (
    <main className="m-auto w-full max-w-sm p-6">
      <h1 className="mb-6 text-2xl font-semibold">Sign in</h1>
      <form method="post" onSubmit={handleSubmit} className="flex flex-col gap-4">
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
          <p role="alert" className="text-red-700 dark:text-red-400">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-foreground px-4 py-2 font-medium text-background disabled:opacity-60"
        >
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
