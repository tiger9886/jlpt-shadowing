from datetime import datetime
from sqlalchemy import String, Integer, Float, ForeignKey, DateTime, Text, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.database import Base


class Exam(Base):
    __tablename__ = "exams"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    year: Mapped[str] = mapped_column(String(10))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    mondai: Mapped[list["Mondai"]] = relationship(back_populates="exam", cascade="all, delete-orphan")


class Mondai(Base):
    __tablename__ = "mondai"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    exam_id: Mapped[int] = mapped_column(ForeignKey("exams.id"))
    label: Mapped[str] = mapped_column(String(100))
    order: Mapped[int] = mapped_column(Integer, default=0)

    exam: Mapped["Exam"] = relationship(back_populates="mondai")
    questions: Mapped[list["Question"]] = relationship(back_populates="mondai", cascade="all, delete-orphan")


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    mondai_id: Mapped[int] = mapped_column(ForeignKey("mondai.id"))
    title: Mapped[str] = mapped_column(String(100))
    script: Mapped[str] = mapped_column(Text)
    audio_path: Mapped[str | None] = mapped_column(String(300), nullable=True)
    script_path: Mapped[str | None] = mapped_column(String(300), nullable=True)
    translation: Mapped[str | None] = mapped_column(Text, nullable=True)
    order: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    mondai: Mapped["Mondai"] = relationship(back_populates="questions")
    sessions: Mapped[list["PracticeSession"]] = relationship(back_populates="question", cascade="all, delete-orphan")

    @property
    def best_score(self) -> float | None:
        if not self.sessions:
            return None
        return max(s.accuracy for s in self.sessions)

    @property
    def status(self) -> str:
        score = self.best_score
        if score is None:
            return "none"
        return "done" if score >= 80 else "partial"


class PracticeSession(Base):
    __tablename__ = "practice_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    question_id: Mapped[int] = mapped_column(ForeignKey("questions.id"))
    spoken_text: Mapped[str] = mapped_column(Text)
    accuracy: Mapped[float] = mapped_column(Float)
    speed_ratio: Mapped[float | None] = mapped_column(Float, nullable=True)
    correct_segments: Mapped[int] = mapped_column(Integer, default=0)
    total_segments: Mapped[int] = mapped_column(Integer, default=0)
    duration_sec: Mapped[float] = mapped_column(Float, default=0)
    ai_feedback: Mapped[str | None] = mapped_column(Text, nullable=True)  # JSON string from AI service
    practiced_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    question: Mapped["Question"] = relationship(back_populates="sessions")
