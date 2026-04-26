# Backend — JLPT Shadowing API

FastAPI backend: quản lý đề thi, lưu tiến độ học, serve file audio/script.

## Cài đặt

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

## Chạy

```bash
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

## Endpoints chính

| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/api/exams/` | Lấy toàn bộ cây đề thi |
| POST | `/api/exams/` | Tạo đề thi mới |
| POST | `/api/exams/{id}/mondai` | Tạo mondai |
| GET | `/api/mondai/{id}/questions` | Danh sách câu |
| POST | `/api/mondai/{id}/questions` | Tạo câu mới |
| POST | `/api/mondai/{id}/questions/{id}/audio` | Upload audio |
| POST | `/api/mondai/{id}/questions/{id}/script` | Upload script .txt |
| POST | `/api/questions/{id}/sessions` | Lưu kết quả luyện tập |
| GET | `/api/questions/{id}/sessions` | Lịch sử luyện tập |
| GET | `/api/questions/progress/summary` | Thống kê tổng quan |

## Database

SQLite (file `jlpt.db`), tự tạo khi chạy lần đầu. Dùng Alembic để migration:

```bash
alembic init migrations
alembic revision --autogenerate -m "init"
alembic upgrade head
```
