"use client";

import { useEffect, useState } from "react";
import { ApiError, listGoals, type Goal } from "@/lib/api";
import { GoalForm } from "./goal-form";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; goals: Goal[] };

function errorMessage(error: unknown) {
  return error instanceof ApiError && error.status === 401
    ? "The API rejected your session. Sign out, then sign in again."
    : "Could not load your goals. Try again.";
}

// target_date has no time zone. Formatting in UTC keeps the calendar day intact.
const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

function GoalItem({ goal }: { goal: Goal }) {
  return (
    <li className="border border-line bg-surface p-5">
      <h3 className="text-2xl tracking-[-0.015em] break-words">{goal.title}</h3>
      <p className="mt-1 text-sm break-words text-muted">
        {goal.category} · {goal.status}
        {goal.target_date && ` · Due ${dateFormat.format(new Date(goal.target_date))}`}
      </p>
      {goal.description && (
        <p className="mt-3 break-words whitespace-pre-wrap text-muted">{goal.description}</p>
      )}
    </li>
  );
}

export function Dashboard() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    listGoals().then(
      (goals) => {
        if (!ignore) setState({ status: "ready", goals });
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

  function addGoal(goal: Goal) {
    // The API lists newest first, so a new goal belongs at the top.
    setState((current) =>
      current.status === "ready"
        ? { status: "ready", goals: [goal, ...current.goals] }
        : current,
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-16 pb-24 sm:px-8 sm:pt-24">
      <h1 className="mb-14 text-5xl tracking-[-0.02em] sm:text-6xl">Goals</h1>
      {state.status === "loading" && <p role="status">Loading your goals…</p>}
      {state.status === "error" && (
        <div role="alert">
          <p className="mb-2 text-danger">{state.message}</p>
          <button type="button" onClick={retry} className="underline">
            Try again
          </button>
        </div>
      )}
      {state.status === "ready" && (
        <div className="grid gap-12 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
          <section aria-labelledby="new-goal" className="border border-line bg-surface p-6">
            <h2 id="new-goal" className="mb-5 text-2xl tracking-[-0.015em]">
              New goal
            </h2>
            <GoalForm onCreated={addGoal} />
          </section>
          <section aria-labelledby="your-goals">
            <h2 id="your-goals" className="mb-5 text-2xl tracking-[-0.015em]">
              Your goals
            </h2>
            {state.goals.length === 0 ? (
              <p className="text-muted">No goals yet. Add your first one above.</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {state.goals.map((goal) => (
                  <GoalItem key={goal.id} goal={goal} />
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
