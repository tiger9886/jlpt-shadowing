import os
import shutil
import aiofiles
from fastapi import UploadFile, HTTPException
from app.config import settings

AUDIO_EXTS = {".mp3", ".wav", ".ogg", ".m4a", ".webm"}
SCRIPT_EXTS = {".txt"}
MAX_AUDIO_MB = 50
MAX_SCRIPT_MB = 1


def _ensure_dirs():
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "audio"), exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "scripts"), exist_ok=True)


async def save_audio(question_id: int, file: UploadFile) -> str:
    _ensure_dirs()
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in AUDIO_EXTS:
        raise HTTPException(400, f"Unsupported audio format: {ext}")

    size = 0
    dest = os.path.join(settings.UPLOAD_DIR, "audio", f"{question_id}{ext}")
    async with aiofiles.open(dest, "wb") as f:
        while chunk := await file.read(1024 * 64):
            size += len(chunk)
            if size > MAX_AUDIO_MB * 1024 * 1024:
                raise HTTPException(413, "Audio file too large (max 50MB)")
            await f.write(chunk)
    return dest


async def save_script(question_id: int, file: UploadFile) -> str:
    _ensure_dirs()
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in SCRIPT_EXTS:
        raise HTTPException(400, "Script must be a .txt file")

    content = await file.read(MAX_SCRIPT_MB * 1024 * 1024 + 1)
    if len(content) > MAX_SCRIPT_MB * 1024 * 1024:
        raise HTTPException(413, "Script file too large (max 1MB)")

    dest = os.path.join(settings.UPLOAD_DIR, "scripts", f"{question_id}.txt")
    async with aiofiles.open(dest, "wb") as f:
        await f.write(content)

    return content.decode("utf-8", errors="replace").strip()


def delete_files(question_id: int):
    for ext in AUDIO_EXTS:
        path = os.path.join(settings.UPLOAD_DIR, "audio", f"{question_id}{ext}")
        if os.path.exists(path):
            os.remove(path)
    script_path = os.path.join(settings.UPLOAD_DIR, "scripts", f"{question_id}.txt")
    if os.path.exists(script_path):
        os.remove(script_path)


def audio_url(question_id: int) -> str | None:
    """Return public URL path for audio file if it exists."""
    for ext in AUDIO_EXTS:
        path = os.path.join(settings.UPLOAD_DIR, "audio", f"{question_id}{ext}")
        if os.path.exists(path):
            return f"/files/audio/{question_id}{ext}"
    return None
