import httpx
from app.config import settings

AI_TIMEOUT = 60.0


async def call_ai(endpoint: str, payload: dict) -> dict:
    """Generic call to AI service. Returns {} on failure (AI is optional)."""
    try:
        async with httpx.AsyncClient(timeout=AI_TIMEOUT) as client:
            r = await client.post(f"{settings.AI_SERVICE_URL}{endpoint}", json=payload)
            r.raise_for_status()
            return r.json()
    except Exception as e:
        print(f"[AI service] {endpoint} failed: {e}")
        return {}


async def grade_shadowing(script: str, spoken_text: str, duration_sec: float) -> dict:
    return await call_ai("/ai/grade", {
        "script": script,
        "spoken_text": spoken_text,
        "duration_sec": duration_sec,
    })


async def suggest_next(weak_scripts: list[str]) -> dict:
    return await call_ai("/ai/suggest", {"weak_scripts": weak_scripts})


async def analyze_vocabulary(script: str) -> dict:
    return await call_ai("/ai/vocabulary", {"script": script})


async def translate(script: str, target_lang: str = "vi") -> dict:
    return await call_ai("/ai/translate", {"script": script, "target_lang": target_lang})
