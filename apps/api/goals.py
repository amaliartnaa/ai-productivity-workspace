from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from auth import get_current_subject
from database import get_db
from models import Goal, User
from schemas import GoalCreate, GoalRead

router = APIRouter(
    prefix="/api/v1/goals",
    tags=["Goals"],
)

@router.post(
    "",
    response_model=GoalRead,
    status_code=status.HTTP_201_CREATED,
)
def create_goal(
    payload: GoalCreate,
    subject: str = Depends(get_current_subject),
    db: Session = Depends(get_db),
):
    statement = (
        insert(User)
        .values(auth_subject=subject)
        .on_conflict_do_nothing(
            index_elements=[User.auth_subject]
        )
    )

    db.execute(statement)

    user = db.scalars(
        select(User).where(
            User.auth_subject == subject
        )
    ).one()

    goal = Goal(
        user_id=user.id,
        **payload.model_dump(),
    )

    db.add(goal)
    db.commit()
    db.refresh(goal)

    return goal

@router.get(
    "",
    response_model=list[GoalRead],
)
def list_goals(
    subject: str = Depends(get_current_subject),
    db: Session = Depends(get_db),
):
    statement = (
        select(Goal)
        .join(User, Goal.user_id == User.id)
        .where(User.auth_subject == subject)
        .order_by(Goal.created_at.desc())
    )

    return db.scalars(statement).all()
