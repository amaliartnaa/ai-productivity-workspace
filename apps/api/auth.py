import os
from uuid import UUID

import httpx
from fastapi import Depends, HTTPException
from fastapi.security import (
    HTTPAuthorizationCredentials,
    HTTPBearer,
)

bearer_scheme = HTTPBearer(auto_error=False)

def unauthorized():
    return HTTPException(
        status_code=401,
        detail="Invalid or missing access token",
        headers={"WWW-Authenticate": "Bearer"},
    )

def get_current_subject(
        credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> str:

    if credentials is None:
        raise unauthorized()

    supabase_url = os.environ["SUPABASE_URL"].rstrip("/")
    publishable_key = os.environ["SUPABASE_PUBLISHABLE_KEY"]

    try:
        response = httpx.get(
            f"{supabase_url}/auth/v1/user",
            headers={
                "apikey": publishable_key,
                "Authorization": (
                    f"Bearer {credentials.credentials}"
                ),
            },
            timeout=10.0
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Authentication service unavailable",
        ) from None

    if response.status_code in (400, 401, 403):
        raise unauthorized()

    if response.status_code != 200:
        raise HTTPException(
            status_code=503,
            detail="Authentication service unavailable",
        )

    try:
        user = response.json()
        subject = str(UUID(user["id"]))

    except (ValueError, KeyError, TypeError):
        raise HTTPException(
            status_code=503,
            detail="Invalid authentication service response",
        ) from None

    if user.get("is_anonymous", False):
        raise unauthorized()

    return subject
