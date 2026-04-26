from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.db.database import get_db
from app.models.models import Question, Mondai
from app.schemas.schemas import QuestionCreate, QuestionOut, QuestionUpdate
from app.services import file_service

router = APIRouter(prefix="/mondai", tags=["questions"])


@router.get("/{mondai_id}/questions", response_model=list[QuestionOut])
async def list_questions(mondai_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Question)
        .options(selectinload(Question.sessions))
        .where(Question.mondai_id == mondai_id)
        .order_by(Question.order)
    )
    questions = result.scalars().all()
    return [_enrich(q) for q in questions]


@router.post("/{mondai_id}/questions", response_model=QuestionOut, status_code=201)
async def create_question(mondai_id: int, body: QuestionCreate, db: AsyncSession = Depends(get_db)):
    mondai = await db.get(Mondai, mondai_id)
    if not mondai:
        raise HTTPException(404, "Mondai not found")
    q = Question(mondai_id=mondai_id, **body.model_dump())
    db.add(q)
    await db.commit()
    await db.refresh(q)
    return _enrich(q)


@router.get("/{mondai_id}/questions/{q_id}", response_model=QuestionOut)
async def get_question(mondai_id: int, q_id: int, db: AsyncSession = Depends(get_db)):
    q = await _get_or_404(db, q_id, mondai_id)
    return _enrich(q)


@router.patch("/{mondai_id}/questions/{q_id}", response_model=QuestionOut)
async def update_question(mondai_id: int, q_id: int, body: QuestionUpdate, db: AsyncSession = Depends(get_db)):
    q = await _get_or_404(db, q_id, mondai_id)
    for k, v in body.model_dump(exclude_none=True).items():
        setattr(q, k, v)
    await db.commit()
    await db.refresh(q)
    return _enrich(q)


@router.delete("/{mondai_id}/questions/{q_id}", status_code=204)
async def delete_question(mondai_id: int, q_id: int, db: AsyncSession = Depends(get_db)):
    q = await _get_or_404(db, q_id, mondai_id)
    file_service.delete_files(q_id)
    await db.delete(q)
    await db.commit()


# ── File upload ────────────────────────────────────────
@router.post("/{mondai_id}/questions/{q_id}/audio", response_model=QuestionOut)
async def upload_audio(
    mondai_id: int, q_id: int,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    q = await _get_or_404(db, q_id, mondai_id)
    path = await file_service.save_audio(q_id, file)
    q.audio_path = path
    await db.commit()
    await db.refresh(q)
    return _enrich(q)


@router.post("/{mondai_id}/questions/{q_id}/script", response_model=QuestionOut)
async def upload_script(
    mondai_id: int, q_id: int,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    q = await _get_or_404(db, q_id, mondai_id)
    text = await file_service.save_script(q_id, file)
    q.script = text
    await db.commit()
    await db.refresh(q)
    return _enrich(q)


# ── Serve audio file ───────────────────────────────────
@router.get("/{mondai_id}/questions/{q_id}/audio/file")
async def get_audio_file(mondai_id: int, q_id: int, db: AsyncSession = Depends(get_db)):
    q = await _get_or_404(db, q_id, mondai_id)
    if not q.audio_path:
        raise HTTPException(404, "No audio file for this question")
    return FileResponse(q.audio_path, media_type="audio/mpeg")


# ── Helpers ────────────────────────────────────────────
async def _get_or_404(db: AsyncSession, q_id: int, mondai_id: int) -> Question:
    result = await db.execute(
        select(Question)
        .options(selectinload(Question.sessions))
        .where(Question.id == q_id, Question.mondai_id == mondai_id)
    )
    q = result.scalar_one_or_none()
    if not q:
        raise HTTPException(404, "Question not found")
    return q


def _enrich(q: Question) -> QuestionOut:
    return QuestionOut(
        id=q.id,
        mondai_id=q.mondai_id,
        title=q.title,
        script=q.script,
        audio_path=file_service.audio_url(q.id),
        translation=q.translation,
        order=q.order,
        status=q.status,
        best_score=q.best_score,
    )
