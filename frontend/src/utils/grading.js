/**
 * Grade spoken text against the reference script.
 * Returns { accuracy, speedRatio, segments, wrongChars, feedback }
 */
export function gradeResult({ spokenText, script, durationSec }) {
  const clean = (s) => s.replace(/[。、！？\s]/g, '')
  const scriptClean = clean(script)
  const spokenClean = clean(spokenText)

  // character-level accuracy
  const scriptChars = [...scriptClean]
  const spokenChars = [...spokenClean]
  let matchCount = 0
  const wrongChars = []

  const minLen = Math.min(scriptChars.length, spokenChars.length)
  for (let i = 0; i < minLen; i++) {
    if (scriptChars[i] === spokenChars[i]) matchCount++
    else wrongChars.push(scriptChars[i])
  }

  const accuracy = scriptChars.length > 0
    ? Math.round((matchCount / scriptChars.length) * 100)
    : 0

  // speed ratio: native N2 pace ≈ 5 chars/sec
  const expectedDuration = scriptChars.length / 5
  const speedRatio = expectedDuration > 0 && durationSec > 0
    ? parseFloat((expectedDuration / durationSec).toFixed(2))
    : null

  // segment matching (split by 。or 、)
  const segments = script.split(/[。、]/g).filter(s => s.trim())
  const correctSegments = segments.filter(seg => {
    const s = clean(seg)
    return s.length >= 2 && spokenClean.includes(s.slice(0, Math.min(4, s.length)))
  })

  // feedback messages
  const feedback = []

  if (!spokenText.trim()) {
    feedback.push({ type: 'error', icon: '⚠', text: 'Không nhận được giọng nói — kiểm tra microphone và thử lại.' })
    return { accuracy: 0, speedRatio: null, segments, correctSegments, wrongChars: [], feedback }
  }

  if (accuracy >= 80 && speedRatio !== null && speedRatio >= 0.85 && speedRatio <= 1.15) {
    feedback.push({ type: 'success', icon: '✓', text: `Rất tốt! Độ chính xác ${accuracy}% và tốc độ phù hợp. Luyện thêm vài lần để fluency tốt hơn.` })
  }
  if (accuracy < 70) {
    feedback.push({ type: 'error', icon: '✗', text: `Độ chính xác thấp (${accuracy}%) — hãy nghe ở tốc độ 0.75× rồi shadow từng đoạn nhỏ.` })
  }
  if (speedRatio !== null && speedRatio < 0.8) {
    feedback.push({ type: 'warn', icon: '⚠', text: `Tốc độ chậm hơn bản gốc (${speedRatio}×) — luyện ở 0.75× trước, rồi tăng dần lên 1×.` })
  }
  if (speedRatio !== null && speedRatio > 1.2) {
    feedback.push({ type: 'warn', icon: '⚠', text: `Tốc độ nhanh hơn bản gốc (${speedRatio}×) — chú ý ngắt câu và âm dài.` })
  }
  if (wrongChars.length > 0) {
    const sample = [...new Set(wrongChars)].slice(0, 6).join('・')
    feedback.push({ type: 'info', icon: '📝', text: `Ký tự hay nhầm: ${sample} — tập trung phát âm các phần này.` })
  }

  return { accuracy, speedRatio, segments, correctSegments, wrongChars: [...new Set(wrongChars)], feedback }
}
