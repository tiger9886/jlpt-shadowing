import { useState } from 'react'
import styles from './ScriptDisplay.module.css'

export default function ScriptDisplay({ script, wrongChars, graded, translation, onTranslate, translating }) {
  // split script into segments by 。、 preserving punctuation
  const segments = script
    ? script.split(/(?<=[。、！？])|(?=。|、|！|？)/g).filter(Boolean)
    : []

  const isWrong = (seg) => {
    if (!graded || !wrongChars?.length) return false
    return wrongChars.some(c => seg.includes(c))
  }

  return (
    <div className={styles.card}>
      <div className={styles.label}>Script</div>

      <div className={styles.scriptText}>
        {segments.map((seg, i) => {
          const wrong = isWrong(seg)
          const isPunct = /^[。、！？]$/.test(seg)
          return (
            <span
              key={i}
              className={`${styles.seg} ${graded ? (wrong ? styles.wrong : styles.correct) : styles.pending} ${isPunct ? styles.punct : ''}`}
            >
              {seg}
            </span>
          )
        })}
        {!script && <span className={styles.empty}>câu này chưa có script</span>}
      </div>

      <div className={styles.translationRow}>
        <span className={styles.tlLabel}>VI</span>
        <span className={styles.tlText}>
          {translating ? '読んでいます...' : (translation || '— nhấn để dịch bằng AI —')}
        </span>
        <button className={styles.tlBtn} onClick={onTranslate} disabled={translating || !script}>
          {translating ? '...' : translation ? 'Dịch lại' : 'Dịch'}
        </button>
      </div>
    </div>
  )
}
