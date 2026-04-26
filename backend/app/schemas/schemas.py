from datetime import datetime
from pydantic import BaseModel


# ── Exam ──────────────────────────────────────────────
class ExamCreate(BaseModel):
    name: str
    year: str

class ExamOut(BaseModel):
    id: int
    name: str
    year: str
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Mondai ────────────────────────────────────────────
class MondaiCreate(BaseModel):
    label: str
    order: int = 0

class MondaiOut(BaseModel):
    id: int
    exam_id: int
    label: str
    order: int
    model_config = {"from_attributes": True}


# ── Question ──────────────────────────────────────────
class QuestionCreate(BaseModel):
    title: str
    script: str
    order: int = 0

class QuestionUpdate(BaseModel):
    title: str | None = None
    script: str | None = None
    translation: str | None = None

class QuestionOut(BaseModel):
    id: int
    mondai_id: int
    title: str
    script: str
    audio_path: str | None
    translation: str | None
    order: int
    status: str
    best_score: float | None
    model_config = {"from_attributes": True}


# ── PracticeSession ───────────────────────────────────
class SessionCreate(BaseModel):
    spoken_text: str
    accuracy: float
    speed_ratio: float | None = None
    correct_segments: int = 0
    total_segments: int = 0
    duration_sec: float = 0
    ai_feedback: str | None = None  # JSON string

class SessionOut(BaseModel):
    id: int
    question_id: int
    spoken_text: str
    accuracy: float
    speed_ratio: float | None
    correct_segments: int
    total_segments: int
    duration_sec: float
    ai_feedback: str | None
    practiced_at: datetime
    model_config = {"from_attributes": True}


# ── Full tree (for frontend initial load) ─────────────
class QuestionSummary(BaseModel):
    id: int
    title: str
    order: int
    status: str
    best_score: float | None
    model_config = {"from_attributes": True}

class MondaiWithQuestions(BaseModel):
    id: int
    label: str
    order: int
    questions: list[QuestionSummary]
    model_config = {"from_attributes": True}

class ExamTree(BaseModel):
    id: int
    name: str
    year: str
    mondai: list[MondaiWithQuestions]
    model_config = {"from_attributes": True}
