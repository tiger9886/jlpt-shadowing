import { useMemo } from 'react'
import { useStore } from '../store/useStore'
import styles from './AudioPlayer.module.css'

const BARS = 80

function fmtTime(s) {
  if (!s || isNaN(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

// deterministic fake waveform from script text
function makeWaveHeights(seed) {
  const h = []
  let v = seed.charCodeAt(0) || 42
  for (let i = 0; i < BARS; i++) {
    v = (v * 1664525 + 1013904223) & 0xffffffff
    h.push(4 + (Math.abs(v) % 28))
  }
  return h
}

const SPEEDS = [0.6, 0.75, 1.0, 1.25]

export default function AudioPlayer({ playing, currentTime, duration, onTogglePlay, onSeekPct, onSkip, scriptSeed = 'default' }) {
  const loopEnabled = useStore(s => s.loopEnabled)
  const setLoopEnabled = useStore(s => s.setLoopEnabled)
  const playbackSpeed = useStore(s => s.playbackSpeed)
  const setPlaybackSpeed = useStore(s => s.setPlaybackSpeed)
  const { prev, next } = useStore(s => s.getPrevNextQuestion())
  const setActiveQuestion = useStore(s => s.setActiveQuestion)

  const pct = duration > 0 ? (currentTime / duration) * 100 : 0
  const barHeights = useMemo(() => makeWaveHeights(scriptSeed), [scriptSeed])

  return (
    <div className={styles.card}>
      <div className={styles.label}>Phát audio</div>

      {/* waveform */}
      <div
        className={styles.waveform}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          onSeekPct((e.clientX - rect.left) / rect.width)
        }}
      >
        <div className={styles.progressFill} style={{ width: `${pct}%` }} />
        <div className={styles.bars}>
          {barHeights.map((h, i) => (
            <div
              key={i}
              className={styles.bar}
              style={{
                height: h,
                background: i < Math.floor(BARS * pct / 100) ? 'var(--accent)' : 'var(--text3)',
              }}
            />
          ))}
        </div>
      </div>

      <div className={styles.timeRow}>
        <span>{fmtTime(currentTime)}</span>
        <span>{duration ? fmtTime(duration) : '—'}</span>
      </div>

      {/* controls */}
      <div className={styles.controls}>
        <button
          className={styles.ctrlBtn}
          onClick={() => prev && setActiveQuestion(prev)}
          disabled={!prev}
        >◀ câu trước</button>

        <button className={styles.ctrlBtn} onClick={() => onSkip(-5)}>↩ 5s</button>

        <button className={styles.playBtn} onClick={onTogglePlay}>
          {playing ? '⏸' : '▶'}
        </button>

        <button className={styles.ctrlBtn} onClick={() => onSkip(5)}>5s ↪</button>

        <button
          className={`${styles.ctrlBtn} ${loopEnabled ? styles.active : ''}`}
          onClick={() => setLoopEnabled(!loopEnabled)}
        >🔁 loop</button>

        <button
          className={styles.ctrlBtn}
          onClick={() => next && setActiveQuestion(next)}
          disabled={!next}
        >câu sau ▶</button>
      </div>

      {/* speed */}
      <div className={styles.speedRow}>
        {SPEEDS.map(s => (
          <button
            key={s}
            className={`${styles.speedChip} ${playbackSpeed === s ? styles.speedActive : ''}`}
            onClick={() => setPlaybackSpeed(s)}
          >
            {s}×
          </button>
        ))}
      </div>
    </div>
  )
}
