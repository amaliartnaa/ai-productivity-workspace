import { getSupabase } from "./supabase";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly fieldErrors: Record<string, string> = {},
  ) {
    super(`API request failed with status ${status}`);
    this.name = "ApiError";
  }
}

// FastAPI reports validation errors as { detail: [{ loc: ["body", field], msg }] }.
async function readFieldErrors(response: Response) {
  if (response.status !== 422) return {};
  const body = await response.json().catch(() => null);
  const errors: Record<string, string> = {};
  if (Array.isArray(body?.detail)) {
    for (const { loc, msg } of body.detail) {
      errors[String(loc.at(-1))] = msg;
    }
  }
  return errors;
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  // getSession refreshes an expired access token before returning it.
  const { data, error } = await getSupabase().auth.getSession();
  if (error) throw error;
  if (!data.session) throw new ApiError(401);

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${data.session.access_token}`);

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    ...init,
    headers,
  });
  if (!response.ok) {
    throw new ApiError(response.status, await readFieldErrors(response));
  }
  return response.json();
}

export type Goal = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: "active" | "completed" | "archived";
  target_date: string | null;
  created_at: string;
  updated_at: string;
};

export type GoalCreate = {
  title: string;
  category: string;
  description: string | null;
  target_date: string | null;
};

export function listGoals() {
  return apiFetch<Goal[]>("/api/v1/goals");
}

export function createGoal(goal: GoalCreate) {
  return apiFetch<Goal>("/api/v1/goals", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(goal),
  });
}
