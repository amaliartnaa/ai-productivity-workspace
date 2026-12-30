from fastapi.testclient import TestClient
from main import app
from auth import get_current_subject
from database import get_db

client = TestClient(app)

def test_list_goals_without_token():
    response = client.get("/api/v1/goals")
    assert response.status_code == 401

def test_create_goal_without_token():
    response = client.post("/api/v1/goals", json={
        "title": "Test Goal",
        "category": "education",
    })

    assert response.status_code == 401

def test_create_goal_with_empty_title(monkeypatch):
    monkeypatch.setitem(
        app.dependency_overrides,
        get_current_subject,
        lambda: "11111111-1111-4111-8111-111111111111",
    )

    monkeypatch.setitem(
        app.dependency_overrides,
        get_db,
        lambda: None,
    )

    payload = {
        "title": "",
        "category": "education",
    }

    response = client.post(
        "api/v1/goals",
        json=payload,
    )

    assert response.status_code == 422

    assert any(
        error["loc"] == ["body", "title"]
        for error in response.json()["detail"]
    )