# JLPT N2 Shadowing — Monorepo 🎧

Ứng dụng luyện nghe JLPT N2 theo phương pháp shadowing.

```
jlpt-shadowing/
├── frontend/   React + Vite — giao diện người dùng
├── backend/    Python + FastAPI — API, lưu progress, quản lý file
└── ai/         Python + FastAPI — AI service dùng Ollama (opensource)
```

## Khởi động toàn bộ

```bash
# Terminal 1 — AI service (port 8001)
cd ai && uvicorn app.main:app --reload --port 8001

# Terminal 2 — Backend (port 8000)
cd backend && uvicorn app.main:app --reload --port 8000

# Terminal 3 — Frontend (port 5173)
cd frontend && npm run dev
```

Xem README trong từng folder để biết thêm chi tiết.
