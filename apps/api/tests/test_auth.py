import httpx
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)

def test_invalid_access_token(monkeypatch):
    def mock_supabase_response(*args, **kwargs):
        return httpx.Response(status_code=401)

    monkeypatch.setattr(
        "auth.httpx.get",
        mock_supabase_response
    )

    response = client.get(
        "/api/v1/me",
        headers={
            "Authorization": "Bearer invalid-token",
        },
    )

    assert response.status_code == 401