# AI Service — JLPT Shadowing

AI service chạy local dùng **Ollama** + model **qwen2.5** (hỗ trợ tiếng Nhật tốt).

## Yêu cầu

- [Ollama](https://ollama.com/download) đã cài đặt và đang chạy
- Model `qwen2.5:7b` đã pull về

```bash
# Cài Ollama (macOS/Linux)
curl -fsSL https://ollama.com/install.sh | sh

# Pull model (lần đầu ~4.7GB)
ollama pull qwen2.5:7b

# Kiểm tra model đã có chưa
ollama list
```

## Cài đặt & chạy

```bash
cd ai
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

uvicorn app.main:app --reload --port 8001
```

API docs: http://localhost:8001/docs

## Endpoints

| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/ai/health` | Kiểm tra Ollama có chạy không |
| POST | `/ai/grade` | Chấm điểm shadowing nâng cao (ngữ nghĩa, pitch, study tips) |
| POST | `/ai/suggest` | Gợi ý câu tiếp theo dựa trên điểm yếu |
| POST | `/ai/vocabulary` | Phân tích vocabulary + grammar N2 từ script |
| POST | `/ai/translate` | Dịch script sang tiếng Việt |

## Đổi model

Chỉnh `OLLAMA_MODEL` trong `.env`. Các model khác hỗ trợ tốt tiếng Nhật:

| Model | VRAM | Ghi chú |
|-------|------|---------|
| `qwen2.5:7b` | ~6GB | Khuyến nghị, cân bằng tốt |
| `qwen2.5:3b` | ~3GB | Nhẹ hơn, máy yếu |
| `qwen2.5:14b` | ~10GB | Chất lượng cao hơn |
| `llama3.2:3b` | ~3GB | Tiếng Anh tốt, Nhật trung bình |

## Ví dụ request

```bash
# Chấm điểm shadowing
curl -X POST http://localhost:8001/ai/grade \
  -H "Content-Type: application/json" \
  -d '{
    "script": "田中さんは毎朝六時に起きて、駅まで歩いて行きます。",
    "spoken_text": "田中さんは毎朝六時に起きて、電車で会社に通っています。",
    "duration_sec": 4.5
  }'

# Phân tích vocabulary
curl -X POST http://localhost:8001/ai/vocabulary \
  -H "Content-Type: application/json" \
  -d '{"script": "環境問題について、私たちの日常生活でできることは多くあります。"}'
```
