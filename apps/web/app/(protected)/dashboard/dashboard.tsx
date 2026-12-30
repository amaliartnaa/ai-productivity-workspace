"use client";

import { useEffect, useState } from "react";
import { ApiError, getMe, type Me } from "@/lib/api";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; me: Me };

function errorMessage(error: unknown) {
  return error instanceof ApiError && error.status === 401
    ? "The API rejected your session. Sign out, then sign in again."
    : "Could not reach the API. Check that it is running and try again.";
}

export function Dashboard() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    getMe().then(
      (me) => {
        if (!ignore) setState({ status: "ready", me });
      },
      (error) => {
        if (!ignore) setState({ status: "error", message: errorMessage(error) });
      },
    );
    return () => {
      ignore = true;
    };
  }, [attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }

  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Dashboard</h1>
      {state.status === "loading" && <p role="status">Verifying your account…</p>}
      {state.status === "error" && (
        <div role="alert">
          <p className="mb-2 text-red-700 dark:text-red-400">{state.message}</p>
          <button type="button" onClick={retry} className="underline">
            Try again
          </button>
        </div>
      )}
      {state.status === "ready" && (
        <p>
          Verified by the API as <code className="break-all">{state.me.auth_subject}</code>
        </p>
      )}
    </main>
  );
}
