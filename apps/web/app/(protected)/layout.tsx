"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { getSupabase } from "@/lib/supabase";

// User experience only. FastAPI enforces authorization on every request.
export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const router = useRouter();
  const [signOutFailed, setSignOutFailed] = useState(false);

  useEffect(() => {
    if (auth.status === "signedOut") router.replace("/login");
  }, [auth.status, router]);

  async function handleSignOut() {
    setSignOutFailed(false);
    const { error } = await getSupabase().auth.signOut({ scope: "local" });
    if (error) setSignOutFailed(true);
  }

  if (auth.status !== "signedIn") {
    return (
      <p role="status" className="m-auto">
        Loading…
      </p>
    );
  }

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-300 px-6 py-4 dark:border-zinc-700">
        <span className="font-semibold">Productivity Workspace</span>
        <div className="flex flex-wrap items-center gap-4">
          {signOutFailed && (
            <span role="alert" className="text-red-700 dark:text-red-400">
              Could not sign out. Try again.
            </span>
          )}
          <span>{auth.user.email}</span>
          <button type="button" onClick={handleSignOut} className="underline">
            Sign out
          </button>
        </div>
      </header>
      {children}
    </>
  );
}
