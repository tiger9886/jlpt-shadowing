import { useState } from 'react'
import { useStore } from '../store/useStore'
import styles from './Sidebar.module.css'

export default function Sidebar({ onAddQuestion }) {
  const exams = useStore(s => s.exams)
  const activeQuestionId = useStore(s => s.activeQuestionId)
  const setActiveQuestion = useStore(s => s.setActiveQuestion)
  const [collapsed, setCollapsed] = useState({})

  const toggle = (id) => setCollapsed(p => ({ ...p, [id]: !p[id] }))

  const statusClass = (s) => s === 'done' ? styles.done : s === 'partial' ? styles.partial : styles.none

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarTitle}>Đề thi</div>

      {exams.map(ex => (
        <div key={ex.id} className={styles.examBlock}>
          <div className={styles.examName}>{ex.name}</div>

          {ex.mondai.map(mo => (
            <div key={mo.id} className={styles.mondaiBlock}>
              <button
                className={styles.mondaiHeader}
                onClick={() => toggle(mo.id)}
              >
                <span className={styles.mondaiLabel}>{mo.label}</span>
                <span className={styles.mondaiCount}>
                  {collapsed[mo.id] ? '▸' : '▾'} {mo.questions.length}問
                </span>
              </button>

              {!collapsed[mo.id] && (
                <div className={styles.questionList}>
                  {mo.questions.map((q, i) => (
                    <button
                      key={q.id}
                      className={`${styles.qItem} ${activeQuestionId === q.id ? styles.qActive : ''}`}
                      onClick={() => setActiveQuestion(q.id)}
                    >
                      <span className={styles.qNum}>{i + 1}</span>
                      <span className={styles.qTitle}>{q.title}</span>
                      {q.lastScore !== null && (
                        <span className={styles.qScore}>{q.lastScore}%</span>
                      )}
                      <span className={`${styles.qDot} ${statusClass(q.status)}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          <div className={styles.examDivider} />
        </div>
      ))}

      <button className={styles.addBtn} onClick={onAddQuestion}>
        ＋ Thêm câu mới
      </button>
    </aside>
  )
}
