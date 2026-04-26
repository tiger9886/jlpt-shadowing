import styles from './RecordPanel.module.css'

export default function RecordPanel({ isRecording, isSupported, interimText, recSeconds, onToggle }) {
  const fmtTime = (s) => `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`

  return (
    <div className={styles.card}>
      <div className={styles.label}>Ghi âm shadow</div>
      <div className={styles.row}>
        <button
          className={`${styles.recBtn} ${isRecording ? styles.recording : ''}`}
          onClick={onToggle}
          disabled={!isSupported}
        >
          <span className={styles.dot} />
          {isRecording ? 'Dừng ghi âm' : 'Bắt đầu ghi âm'}
        </button>

        {isRecording && (
          <span className={styles.timer}>{fmtTime(recSeconds)}</span>
        )}

        <span className={styles.hint}>
          {!isSupported
            ? '⚠ Cần dùng Chrome để ghi âm'
            : isRecording
              ? interimText
                ? `Đang nghe: "${interimText.slice(-50)}…"`
                : 'Đang lắng nghe...'
              : 'Nhấn ghi âm rồi đọc theo script — app tự chấm điểm'}
        </span>
      </div>
    </div>
  )
}
