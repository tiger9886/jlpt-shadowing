from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers.ai_router import router as ai_router

app = FastAPI(
    title="JLPT Shadowing — AI Service",
    version="1.0.0",
    description="AI service powered by Ollama (qwen2.5) for shadowing evaluation",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai_router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "jlpt-shadowing-ai"}
