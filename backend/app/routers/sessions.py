from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.db.database import get_db
from app.models.models import PracticeSession, Question
from app.schemas.schemas import SessionCreate, SessionOut
from app.services.ai_client import grade_shadowing

router = APIRouter(prefix="/questions", tags=["sessions"])


@router.post("/{q_id}/sessions", response_model=SessionOut, status_code=201)
async def create_session(q_id: int, body: SessionCreate, db: AsyncSession = Depends(get_db)):
    """Save a practice session. Optionally calls AI for enhanced feedback."""
    q = await db.get(Question, q_id)
    if not q:
        raise HTTPException(404, "Question not found")

    # If no AI feedback provided from frontend, try calling AI service
    ai_feedback = body.ai_feedback
    if not ai_feedback and body.spoken_text:
        ai_result = await grade_shadowing(q.script, body.spoken_text, body.duration_sec)
        if ai_result:
            import json
            ai_feedback = json.dumps(ai_result, ensure_ascii=False)

    session = PracticeSession(
        question_id=q_id,
        spoken_text=body.spoken_text,
        accuracy=body.accuracy,
        speed_ratio=body.speed_ratio,
        correct_segments=body.correct_segments,
        total_segments=body.total_segments,
        duration_sec=body.duration_sec,
        ai_feedback=ai_feedback,
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return session


@router.get("/{q_id}/sessions", response_model=list[SessionOut])
async def list_sessions(q_id: int, limit: int = 20, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(PracticeSession)
        .where(PracticeSession.question_id == q_id)
        .order_by(PracticeSession.practiced_at.desc())
        .limit(limit)
    )
    return result.scalars().all()


@router.get("/{q_id}/sessions/best", response_model=SessionOut | None)
async def best_session(q_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(PracticeSession)
        .where(PracticeSession.question_id == q_id)
        .order_by(PracticeSession.accuracy.desc())
        .limit(1)
    )
    return result.scalar_one_or_none()


# ── Progress overview ──────────────────────────────────
@router.get("/progress/summary")
async def progress_summary(db: AsyncSession = Depends(get_db)):
    """Return aggregate stats: total practiced, avg accuracy, streak etc."""
    total_sessions = await db.scalar(select(func.count(PracticeSession.id)))
    avg_accuracy = await db.scalar(select(func.avg(PracticeSession.accuracy)))
    total_questions_practiced = await db.scalar(
        select(func.count(func.distinct(PracticeSession.question_id)))
    )

    # Questions with best score >= 80
    subq = (
        select(PracticeSession.question_id, func.max(PracticeSession.accuracy).label("best"))
        .group_by(PracticeSession.question_id)
        .subquery()
    )
    done_count = await db.scalar(select(func.count()).where(subq.c.best >= 80))

    return {
        "total_sessions": total_sessions or 0,
        "avg_accuracy": round(avg_accuracy or 0, 1),
        "total_questions_practiced": total_questions_practiced or 0,
        "questions_done": done_count or 0,
    }
