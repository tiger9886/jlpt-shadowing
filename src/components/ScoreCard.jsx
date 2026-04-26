import styles from './ScoreCard.module.css'

export default function ScoreCard({ result }) {
  if (!result) return null
  const { accuracy, speedRatio, correctSegments, segments, feedback } = result

  const accClass = accuracy >= 80 ? styles.good : accuracy >= 60 ? styles.ok : styles.bad
  const speedClass = speedRatio === null ? '' : (speedRatio >= 0.85 && speedRatio <= 1.15 ? styles.good : styles.ok)
  const segClass = correctSegments.length === segments.length ? styles.good
    : correctSegments.length >= segments.length * 0.7 ? styles.ok : styles.bad

  const fbTypeClass = { success: styles.fbSuccess, error: styles.fbError, warn: styles.fbWarn, info: styles.fbInfo }

  return (
    <div className={styles.card}>
      <div className={styles.label}>Kết quả</div>

      <div className={styles.grid}>
        <div className={styles.cell}>
          <div className={`${styles.val} ${accClass}`}>{accuracy}%</div>
          <div className={styles.cellLabel}>Độ chính xác</div>
        </div>
        <div className={styles.cell}>
          <div className={`${styles.val} ${speedClass}`}>
            {speedRatio !== null ? `${speedRatio}×` : '—'}
          </div>
          <div className={styles.cellLabel}>Tốc độ so gốc</div>
        </div>
        <div className={styles.cell}>
          <div className={`${styles.val} ${segClass}`}>{correctSegments.length}/{segments.length}</div>
          <div className={styles.cellLabel}>Đoạn đúng</div>
        </div>
      </div>

      <div className={styles.feedbacks}>
        {feedback.map((fb, i) => (
          <div key={i} className={`${styles.fbItem} ${fbTypeClass[fb.type] || ''}`}>
            <span className={styles.fbIcon}>{fb.icon}</span>
            <span className={styles.fbText}>{fb.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
