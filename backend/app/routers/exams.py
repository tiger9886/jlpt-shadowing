from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.db.database import get_db
from app.models.models import Exam, Mondai
from app.schemas.schemas import ExamCreate, ExamOut, ExamTree, MondaiCreate, MondaiOut

router = APIRouter(prefix="/exams", tags=["exams"])


@router.get("/", response_model=list[ExamTree])
async def list_exams(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Exam).options(
            selectinload(Exam.mondai).selectinload(Mondai.questions)
        ).order_by(Exam.created_at.desc())
    )
    return result.scalars().all()


@router.post("/", response_model=ExamOut, status_code=201)
async def create_exam(body: ExamCreate, db: AsyncSession = Depends(get_db)):
    exam = Exam(**body.model_dump())
    db.add(exam)
    await db.commit()
    await db.refresh(exam)
    return exam


@router.delete("/{exam_id}", status_code=204)
async def delete_exam(exam_id: int, db: AsyncSession = Depends(get_db)):
    exam = await db.get(Exam, exam_id)
    if not exam:
        raise HTTPException(404, "Exam not found")
    await db.delete(exam)
    await db.commit()


# ── Mondai under exam ──────────────────────────────────
@router.post("/{exam_id}/mondai", response_model=MondaiOut, status_code=201)
async def create_mondai(exam_id: int, body: MondaiCreate, db: AsyncSession = Depends(get_db)):
    exam = await db.get(Exam, exam_id)
    if not exam:
        raise HTTPException(404, "Exam not found")
    mondai = Mondai(exam_id=exam_id, **body.model_dump())
    db.add(mondai)
    await db.commit()
    await db.refresh(mondai)
    return mondai


@router.delete("/{exam_id}/mondai/{mondai_id}", status_code=204)
async def delete_mondai(exam_id: int, mondai_id: int, db: AsyncSession = Depends(get_db)):
    mondai = await db.get(Mondai, mondai_id)
    if not mondai or mondai.exam_id != exam_id:
        raise HTTPException(404, "Mondai not found")
    await db.delete(mondai)
    await db.commit()
