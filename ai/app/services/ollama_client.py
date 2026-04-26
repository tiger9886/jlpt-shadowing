import httpx
import json
from app.config import settings

TIMEOUT = 120.0


async def chat(messages: list[dict], system: str = "", temperature: float = 0.3) -> str:
    """
    Call Ollama /api/chat endpoint.
    Returns the assistant message text.
    """
    payload = {
        "model": settings.OLLAMA_MODEL,
        "messages": messages,
        "stream": False,
        "options": {"temperature": temperature},
    }
    if system:
        payload["system"] = system

    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        r = await client.post(f"{settings.OLLAMA_URL}/api/chat", json=payload)
        r.raise_for_status()
        data = r.json()
        return data["message"]["content"]


async def chat_json(messages: list[dict], system: str = "", temperature: float = 0.1) -> dict:
    """
    Same as chat() but parses the response as JSON.
    Falls back to {} on parse error.
    """
    raw = await chat(messages, system=system, temperature=temperature)
    # strip markdown fences if model wraps response
    clean = raw.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        return json.loads(clean)
    except json.JSONDecodeError:
        return {"raw": raw}


async def is_available() -> bool:
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            r = await client.get(f"{settings.OLLAMA_URL}/api/tags")
            return r.status_code == 200
    except Exception:
        return False
