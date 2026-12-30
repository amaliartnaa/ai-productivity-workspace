import { getSupabase } from "./supabase";

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`API request failed with status ${status}`);
    this.name = "ApiError";
  }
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
  if (!response.ok) throw new ApiError(response.status);
  return response.json();
}

export type Me = { auth_subject: string };

export function getMe() {
  return apiFetch<Me>("/api/v1/me");
}
