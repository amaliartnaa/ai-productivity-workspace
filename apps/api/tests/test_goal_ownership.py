from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from auth import get_current_subject
from database import engine, get_db
from main import app

client = TestClient(app)

def test_users_can_only_access_their_own_goals(monkeypatch):
    user_a = str(uuid4())
    user_b = str(uuid4())

    current_subject = user_a

    with engine.connect() as connection:
        transaction = connection.begin()

        def override_get_db():
            with Session(
                bind=connection,
                join_transaction_mode="create_savepoint",
            ) as session:
                yield session

        monkeypatch.setitem(
            app.dependency_overrides,
            get_db,
            override_get_db,
        )

        monkeypatch.setitem(
            app.dependency_overrides,
            get_current_subject,
            lambda: current_subject,
        )

        try:
            response_a = client.post(
                "/api/v1/goals",
                json={
                    "title": "Master AI Engineering",
                    "category": "education",
                },
            )

            assert response_a.status_code == 201
            goal_a_id = response_a.json()["id"]

            current_subject = user_b

            response_b = client.post(
                "/api/v1/goals",
                json={
                    "title": "Build a Saas Application",
                    "category": "career",
                },
            )

            assert response_b.status_code == 201
            goal_b_id = response_b.json()["id"]

            response = client.get("/api/v1/goals")

            assert response.status_code == 200

            user_b_goal_ids = {
                goal["id"] for goal in response.json()
            }

            assert user_b_goal_ids == {goal_b_id}

            current_subject = user_a

            response = client.get("/api/v1/goals")

            assert response.status_code == 200

            user_a_goal_ids = {
                goal["id"] for goal in response.json()
            }

            assert user_a_goal_ids == {goal_a_id}

        finally:
            transaction.rollback()