import { useRef, useState, useCallback } from 'react'

export function useSpeechRecognition() {
  const recRef = useRef(null)
  const [isRecording, setIsRecording] = useState(false)
  const [interimText, setInterimText] = useState('')
  const finalTextRef = useRef('')

  const isSupported = !!(window.SpeechRecognition || window.webkitSpeechRecognition)

  const start = useCallback(() => {
    if (!isSupported) return false
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const rec = new SR()
    rec.lang = 'ja-JP'
    rec.continuous = true
    rec.interimResults = true
    finalTextRef.current = ''

    rec.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalTextRef.current += e.results[i][0].transcript
        else interim += e.results[i][0].transcript
      }
      setInterimText(finalTextRef.current + interim)
    }

    rec.onerror = (e) => {
      console.warn('Speech recognition error:', e.error)
    }

    rec.start()
    recRef.current = rec
    setIsRecording(true)
    setInterimText('')
    return true
  }, [isSupported])

  const stop = useCallback(() => {
    recRef.current?.stop()
    setIsRecording(false)
    setInterimText('')
    return finalTextRef.current
  }, [])

  return { isSupported, isRecording, interimText, start, stop }
}
