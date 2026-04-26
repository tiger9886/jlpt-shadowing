import { useState } from 'react'
import { useStore } from '../store/useStore'
import styles from './AddQuestionModal.module.css'

export default function AddQuestionModal({ onClose }) {
  const exams = useStore(s => s.exams)
  const addQuestion = useStore(s => s.addQuestion)
  const setActiveQuestion = useStore(s => s.setActiveQuestion)

  const [title, setTitle] = useState('')
  const [scriptText, setScriptText] = useState('')
  const [audioFile, setAudioFile] = useState(null)
  const [txtFile, setTxtFile] = useState(null)
  const [targetExam, setTargetExam] = useState(exams[0]?.id || '')
  const [targetMondai, setTargetMondai] = useState(exams[0]?.mondai[0]?.id || '')

  const selectedExam = exams.find(e => e.id === targetExam)

  const handleSave = async () => {
    let script = scriptText.trim()

    if (txtFile) {
      script = await txtFile.text()
      script = script.trim()
    }

    if (!script) { alert('Cần có script (nhập tay hoặc upload .txt)'); return }

    const newQ = {
      id: 'q_' + Date.now(),
      title: title.trim() || '新しい問題',
      audioSrc: audioFile ? URL.createObjectURL(audioFile) : null,
      script,
      status: 'none',
      lastScore: null,
      translation: null,
    }

    addQuestion(targetExam, targetMondai, newQ)
    setActiveQuestion(newQ.id)
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <span className={styles.modalTitle}>Thêm câu mới</span>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div className={styles.field}>
          <label>Tên câu hỏi</label>
          <input
            type="text"
            placeholder="vd: 会話1"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </div>

        <div className={styles.row2}>
          <div className={styles.field}>
            <label>Đề thi</label>
            <select value={targetExam} onChange={e => {
              setTargetExam(e.target.value)
              const ex = exams.find(x => x.id === e.target.value)
              setTargetMondai(ex?.mondai[0]?.id || '')
            }}>
              {exams.map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
            </select>
          </div>
          <div className={styles.field}>
            <label>Mondai</label>
            <select value={targetMondai} onChange={e => setTargetMondai(e.target.value)}>
              {selectedExam?.mondai.map(mo => (
                <option key={mo.id} value={mo.id}>{mo.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.field}>
          <label>File audio (.mp3 / .wav / .ogg)</label>
          <input
            type="file"
            accept="audio/*"
            onChange={e => setAudioFile(e.target.files[0] || null)}
          />
        </div>

        <div className={styles.field}>
          <label>Script (.txt) — hoặc nhập trực tiếp bên dưới</label>
          <input
            type="file"
            accept=".txt"
            onChange={e => setTxtFile(e.target.files[0] || null)}
          />
        </div>

        <div className={styles.field}>
          <label>Nhập script trực tiếp</label>
          <textarea
            rows={4}
            placeholder="田中さんは毎朝六時に起きて…"
            value={scriptText}
            onChange={e => setScriptText(e.target.value)}
          />
        </div>

        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onClose}>Hủy</button>
          <button className={styles.saveBtn} onClick={handleSave}>Thêm câu</button>
        </div>
      </div>
    </div>
  )
}
