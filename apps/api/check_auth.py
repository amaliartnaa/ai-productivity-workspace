"""Manual smoke test for Supabase Auth and the local Goal API.

From apps/api:
    uv run --env-file ../../.env python -u check_auth.py
"""
import os
import sys
from getpass import getpass
from uuid import uuid4

import httpx


def check_response(response: httpx.Response, label: str, expected: int) -> bool:
    print(f"{label}: {response.status_code}", flush=True)
    if response.status_code != expected:
        print(f"Expected HTTP {expected}; stopping the smoke test.", flush=True)
        return False
    return True


def main() -> int:
    print("Starting authentication test...", flush=True)

    required = ("SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY")
    missing = [name for name in required if not os.environ.get(name, "").strip()]
    if missing:
        print(f"Missing environment variables: {', '.join(missing)}")
        print("Run from apps/api with --env-file ../../.env.")
        return 1

    supabase_url = os.environ["SUPABASE_URL"].strip().rstrip("/")
    publishable_key = os.environ["SUPABASE_PUBLISHABLE_KEY"].strip()
    api_url = "http://127.0.0.1:8000"

    if not sys.stdin.isatty():
        print("Run this script in an interactive terminal (VS Code Terminal).")
        return 1

    try:
        email = input("Email: ").strip()
        password = getpass("Password: ")
        if not email or not password:
            print("Email and password are required.")
            return 1

        with httpx.Client(timeout=15.0, follow_redirects=False) as client:
            response = client.post(
                f"{supabase_url}/auth/v1/token",
                params={"grant_type": "password"},
                headers={"apikey": publishable_key},
                json={"email": email, "password": password},
            )
            if not check_response(response, "Supabase login", 200):
                if response.status_code in (400, 401, 403):
                    print("Check the test account, password, email confirmation, and project key.")
                return 1
            token = response.json().get("access_token")
            if not isinstance(token, str) or not token:
                print("Supabase did not return an access token.")
                return 1

            headers = {"Authorization": f"Bearer {token}"}
            response = client.get(f"{api_url}/api/v1/me", headers=headers)
            if not check_response(response, "Authentication", 200):
                return 1

            title = f"Smoke test goal {uuid4().hex[:8]}"
            response = client.post(
                f"{api_url}/api/v1/goals",
                headers=headers,
                json={"title": title, "category": "education"},
            )
            if not check_response(response, "Create goal", 201):
                return 1
            goal_id = response.json().get("id")
            if not goal_id:
                print("The created goal response has no ID.")
                return 1

            response = client.get(f"{api_url}/api/v1/goals", headers=headers)
            if not check_response(response, "List goals", 200):
                return 1
            goals = response.json()
            if not isinstance(goals, list) or not any(
                isinstance(goal, dict) and goal.get("id") == goal_id for goal in goals
            ):
                print("Created goal was not found in the list.")
                return 1

        print("Created goal is present in the list.")
        print("All smoke checks passed.")
        return 0

    except (KeyboardInterrupt, EOFError):
        print("\nTest cancelled.")
        return 1
    except httpx.RequestError:
        print("Connection failed. Check internet access, Supabase URL, and FastAPI on port 8000.")
        return 1
    except (ValueError, AttributeError):
        print("Unexpected response format.")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
