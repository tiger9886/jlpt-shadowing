# N2 聴解 Shadowing App 🎧

Ứng dụng luyện nghe tiếng Nhật JLPT N2 theo phương pháp **shadowing**.

## Tính năng

- 📁 Quản lý đề thi theo cấu trúc: **Đề → 5 Mondai → từng câu**
- ▶️ Audio player: seek, loop, skip ±5s, chỉnh tốc độ (0.6×/0.75×/1×/1.25×)
- 🎙️ Ghi âm giọng nói + nhận dạng tiếng Nhật (Web Speech API)
- 📊 Chấm điểm tự động: độ chính xác, tốc độ, highlight từ sai
- 🌏 Dịch script sang tiếng Việt bằng Claude AI
- 🖱️ Drag & Drop file `.mp3` và `.txt` vào câu đang mở

## Yêu cầu

- **Node.js** >= 18
- **Chrome** (Web Speech API chỉ hoạt động tốt trên Chrome)

## Cài đặt & chạy

```bash
# Clone repo
git clone https://github.com/your-username/jlpt-shadowing.git
cd jlpt-shadowing

# Cài dependencies
npm install

# Chạy dev server
npm run dev
```

Mở `http://localhost:5173` trên Chrome.

## Build (mở file HTML trực tiếp, không cần server)

```bash
npm run build
```

Sau khi build xong, mở file `dist/index.html` trực tiếp trên Chrome là dùng được.

> ⚠️ Tính năng dịch AI cần kết nối internet (gọi Anthropic API).

## Cấu trúc project

```
src/
├── components/
│   ├── Sidebar.jsx          # Danh sách đề/mondai/câu
│   ├── AudioPlayer.jsx      # Player với waveform
│   ├── ScriptDisplay.jsx    # Hiển thị script + highlight
│   ├── RecordPanel.jsx      # Ghi âm
│   ├── ScoreCard.jsx        # Kết quả chấm điểm
│   └── AddQuestionModal.jsx # Thêm câu mới
├── hooks/
│   ├── useAudioPlayer.js    # Logic audio HTML5
│   └── useSpeechRecognition.js # Web Speech API
├── store/
│   └── useStore.js          # Zustand global state
├── utils/
│   └── grading.js           # Thuật toán chấm điểm
├── App.jsx
└── main.jsx
```

## Thêm bài nghe của bạn

**Cách 1 — Giao diện:** Nhấn **＋ Thêm câu mới** ở sidebar, upload `.mp3` + `.txt`.

**Cách 2 — Drag & Drop:** Chọn câu trong sidebar, kéo thả file `.mp3` hoặc `.txt` vào app.

**Format script `.txt`:** Mỗi file là script một câu, tiếng Nhật thông thường:
```
田中さんは毎朝六時に起きて、駅まで歩いて行きます。そして電車で会社に通っています。
```

## Tech stack

- **React 18** + **Vite**
- **Zustand** — state management
- **Web Speech API** — nhận dạng giọng nói
- **Anthropic Claude API** — dịch thuật
- CSS Modules
