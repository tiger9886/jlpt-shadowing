import { useState, useEffect, useRef, useCallback } from 'react'
import { useStore } from './store/useStore'
import { useAudioPlayer } from './hooks/useAudioPlayer'
import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { gradeResult } from './utils/grading'
import Sidebar from './components/Sidebar'
import AudioPlayer from './components/AudioPlayer'
import ScriptDisplay from './components/ScriptDisplay'
import RecordPanel from './components/RecordPanel'
import ScoreCard from './components/ScoreCard'
import AddQuestionModal from './components/AddQuestionModal'
import styles from './App.module.css'

export default function App() {
  const activeQuestionId = useStore(s => s.activeQuestionId)
  const loopEnabled = useStore(s => s.loopEnabled)
  const playbackSpeed = useStore(s => s.playbackSpeed)
  const getActiveQuestion = useStore(s => s.getActiveQuestion)
  const updateQuestion = useStore(s => s.updateQuestion)

  const activeData = getActiveQuestion()

  // ── audio ──
  const { playing, currentTime, duration, loadSrc, togglePlay, seekPct, skip } = useAudioPlayer({ loopEnabled, playbackSpeed })

  useEffect(() => {
    if (!activeData) return
    loadSrc(activeData.q.audioSrc)
  }, [activeQuestionId])

  // ── recording ──
  const { isSupported, isRecording, interimText, start, stop } = useSpeechRecognition()
  const [recSeconds, setRecSeconds] = useState(0)
  const timerRef = useRef(null)
  const recStartRef = useRef(null)

  const handleToggleRecord = useCallback(() => {
    if (!isRecording) {
      const ok = start()
      if (!ok) return
      recStartRef.current = Date.now()
      setRecSeconds(0)
      timerRef.current = setInterval(() => setRecSeconds(s => s + 1), 1000)
    } else {
      const spoken = stop()
      clearInterval(timerRef.current)
      const duration = (Date.now() - recStartRef.current) / 1000
      setTimeout(() => {
        if (!activeData) return
        const result = gradeResult({ spokenText: spoken, script: activeData.q.script, durationSec: duration })
        setGradeResult(result)
        updateQuestion(activeQuestionId, {
          lastScore: result.accuracy,
          status: result.accuracy >= 80 ? 'done' : 'partial',
        })
      }, 400)
    }
  }, [isRecording, start, stop, activeData, activeQuestionId])

  // ── grading ──
  const [gradeRes, setGradeResult] = useState(null)

  // reset score when switching question
  useEffect(() => { setGradeResult(null) }, [activeQuestionId])

  // ── translation ──
  const [translating, setTranslating] = useState(false)

  const handleTranslate = useCallback(async () => {
    if (!activeData?.q.script) return
    setTranslating(true)
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 300,
          messages: [{
            role: 'user',
            content: `Dịch câu tiếng Nhật sau sang tiếng Việt ngắn gọn, chỉ trả lời bản dịch:\n\n${activeData.q.script}`,
          }],
        }),
      })
      const data = await res.json()
      const text = data.content?.find(c => c.type === 'text')?.text || 'Không dịch được.'
      updateQuestion(activeQuestionId, { translation: text })
    } catch {
      updateQuestion(activeQuestionId, { translation: 'Lỗi kết nối API.' })
    }
    setTranslating(false)
  }, [activeData, activeQuestionId])

  // ── drag drop ──
  const [dragging, setDragging] = useState(false)
  useEffect(() => {
    const onOver = (e) => { e.preventDefault(); setDragging(true) }
    const onLeave = () => setDragging(false)
    const onDrop = (e) => {
      e.preventDefault(); setDragging(false)
      if (!activeQuestionId) return
      const files = [...e.dataTransfer.files]
      const audio = files.find(f => f.type.startsWith('audio/'))
      const txt   = files.find(f => f.name.endsWith('.txt'))
      const patch = {}
      if (audio) patch.audioSrc = URL.createObjectURL(audio)
      if (txt) {
        txt.text().then(t => updateQuestion(activeQuestionId, { ...patch, script: t.trim() }))
      } else if (audio) {
        updateQuestion(activeQuestionId, patch)
      }
      if (audio && !txt) loadSrc(URL.createObjectURL(audio))
    }
    window.addEventListener('dragover', onOver)
    window.addEventListener('dragleave', onLeave)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragover', onOver)
      window.removeEventListener('dragleave', onLeave)
      window.removeEventListener('drop', onDrop)
    }
  }, [activeQuestionId])

  // ── modal ──
  const [showModal, setShowModal] = useState(false)

  return (
    <div className={styles.app}>
      {/* NAV */}
      <nav className={styles.nav}>
        <span className={styles.logo}>N2<span>聴解</span>.shadow</span>
        <div className={styles.navRight}>
          {activeData && (
            <span className={styles.breadcrumb}>
              {activeData.ex.name} › {activeData.mo.label} › {activeData.q.title}
            </span>
          )}
          {activeData?.q.lastScore != null && (
            <span className={styles.scoreBadge}>{activeData.q.lastScore}%</span>
          )}
        </div>
      </nav>

      {/* BODY */}
      <div className={styles.body}>
        <Sidebar onAddQuestion={() => setShowModal(true)} />

        <main className={styles.main}>
          {!activeData ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>🎧</div>
              <div className={styles.emptyTitle}>Chọn một câu để bắt đầu luyện</div>
              <div className={styles.emptySub}>Chọn đề thi và câu hỏi từ thanh bên trái<br />hoặc thêm bài nghe mới</div>
            </div>
          ) : (
            <>
              <AudioPlayer
                playing={playing}
                currentTime={currentTime}
                duration={duration}
                onTogglePlay={togglePlay}
                onSeekPct={seekPct}
                onSkip={skip}
                scriptSeed={activeData.q.script}
              />
              <ScriptDisplay
                script={activeData.q.script}
                wrongChars={gradeRes?.wrongChars || []}
                graded={!!gradeRes}
                translation={activeData.q.translation}
                onTranslate={handleTranslate}
                translating={translating}
              />
              <RecordPanel
                isRecording={isRecording}
                isSupported={isSupported}
                interimText={interimText}
                recSeconds={recSeconds}
                onToggle={handleToggleRecord}
              />
              <ScoreCard result={gradeRes} />
            </>
          )}
        </main>
      </div>

      {/* drag drop overlay */}
      {dragging && (
        <div className={styles.dropOverlay}>
          Thả .mp3 hoặc .txt vào câu đang mở
        </div>
      )}

      {showModal && <AddQuestionModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
