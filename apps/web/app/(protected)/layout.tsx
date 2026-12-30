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
    <div className="relative isolate flex-1">
      <div aria-hidden="true" className="aurora absolute inset-x-0 top-0 -z-10 h-112" />
      <header className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 text-sm sm:px-8">
        <span className="text-lg font-medium">Productivity Workspace</span>
        <div className="flex flex-wrap items-center gap-4">
          {signOutFailed && (
            <span role="alert" className="text-danger">
              Could not sign out. Try again.
            </span>
          )}
          <span>{auth.user.email}</span>
          <button type="button" onClick={handleSignOut} className="cursor-pointer underline underline-offset-4">
            Sign out
          </button>
        </div>
      </header>
      {children}
    </div>
  );
}
