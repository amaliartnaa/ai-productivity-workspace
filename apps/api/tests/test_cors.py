from fastapi.testclient import TestClient

from main import app, cors_allowed_origins

client = TestClient(app)


def preflight(origin):
    return client.options(
        "/api/v1/me",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "authorization",
        },
    )


def test_preflight_from_allowed_origin():
    origin = cors_allowed_origins[0]

    response = preflight(origin)

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin


def test_preflight_from_unknown_origin():
    response = preflight("https://evil.example")

    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers


def test_unauthorized_response_is_readable_by_allowed_origin():
    origin = cors_allowed_origins[0]

    response = client.get("/api/v1/me", headers={"Origin": origin})

    assert response.status_code == 401
    assert response.headers["access-control-allow-origin"] == origin
