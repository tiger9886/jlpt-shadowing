from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.config import settings
from app.db.database import init_db
from app.routers import exams, questions, sessions


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "audio"), exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "scripts"), exist_ok=True)
    yield


app = FastAPI(
    title="JLPT Shadowing API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded audio files as static
app.mount("/files", StaticFiles(directory=settings.UPLOAD_DIR), name="files")

# Routers
app.include_router(exams.router, prefix="/api")
app.include_router(questions.router, prefix="/api")
app.include_router(sessions.router, prefix="/api")


@app.get("/health")
async def health():
    return {"status": "ok", "service": "jlpt-shadowing-backend"}
