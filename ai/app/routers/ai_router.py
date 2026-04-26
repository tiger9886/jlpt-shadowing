from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services import ai_service
from app.services.ollama_client import is_available

router = APIRouter(prefix="/ai", tags=["ai"])


# ── Request schemas ────────────────────────────────────
class GradeRequest(BaseModel):
    script: str
    spoken_text: str
    duration_sec: float = 0.0

class SuggestRequest(BaseModel):
    weak_scripts: list[str]

class VocabularyRequest(BaseModel):
    script: str

class TranslateRequest(BaseModel):
    script: str
    target_lang: str = "vi"


# ── Endpoints ──────────────────────────────────────────
@router.get("/health")
async def ai_health():
    ollama_ok = await is_available()
    return {
        "status": "ok" if ollama_ok else "degraded",
        "ollama": ollama_ok,
    }


@router.post("/grade")
async def grade(body: GradeRequest):
    """
    Advanced shadowing grader using local LLM.
    Returns semantic accuracy, missed words, pitch notes, study tips.
    """
    if not body.script or not body.spoken_text:
        raise HTTPException(400, "script and spoken_text are required")
    result = await ai_service.grade_shadowing(body.script, body.spoken_text, body.duration_sec)
    return result


@router.post("/suggest")
async def suggest(body: SuggestRequest):
    """
    Analyze weak scripts and suggest what to study next.
    """
    if not body.weak_scripts:
        raise HTTPException(400, "weak_scripts cannot be empty")
    result = await ai_service.suggest_next(body.weak_scripts)
    return result


@router.post("/vocabulary")
async def vocabulary(body: VocabularyRequest):
    """
    Extract N2 vocabulary, grammar patterns, key expressions from script.
    """
    if not body.script:
        raise HTTPException(400, "script is required")
    result = await ai_service.analyze_vocabulary(body.script)
    return result


@router.post("/translate")
async def translate(body: TranslateRequest):
    """
    Translate Japanese script to Vietnamese (or other language).
    """
    if not body.script:
        raise HTTPException(400, "script is required")
    result = await ai_service.translate(body.script, body.target_lang)
    return result
