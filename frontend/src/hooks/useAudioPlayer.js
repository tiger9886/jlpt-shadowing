import { useRef, useState, useEffect, useCallback } from 'react'

export function useAudioPlayer({ loopEnabled, playbackSpeed }) {
  const audioRef = useRef(new Audio())
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  // sync speed
  useEffect(() => {
    audioRef.current.playbackRate = playbackSpeed
  }, [playbackSpeed])

  // event listeners
  useEffect(() => {
    const a = audioRef.current
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onTime = () => setCurrentTime(a.currentTime)
    const onMeta = () => setDuration(a.duration)
    const onEnded = () => {
      if (loopEnabled) { a.currentTime = 0; a.play() }
      else setPlaying(false)
    }

    a.addEventListener('play', onPlay)
    a.addEventListener('pause', onPause)
    a.addEventListener('timeupdate', onTime)
    a.addEventListener('loadedmetadata', onMeta)
    a.addEventListener('ended', onEnded)
    return () => {
      a.removeEventListener('play', onPlay)
      a.removeEventListener('pause', onPause)
      a.removeEventListener('timeupdate', onTime)
      a.removeEventListener('loadedmetadata', onMeta)
      a.removeEventListener('ended', onEnded)
    }
  }, [loopEnabled])

  const loadSrc = useCallback((src) => {
    const a = audioRef.current
    a.pause()
    a.src = src || ''
    a.currentTime = 0
    setCurrentTime(0)
    setDuration(0)
    setPlaying(false)
  }, [])

  const togglePlay = useCallback(() => {
    const a = audioRef.current
    if (!a.src) return false
    a.paused ? a.play() : a.pause()
    return true
  }, [])

  const seek = useCallback((t) => {
    audioRef.current.currentTime = Math.max(0, Math.min(t, audioRef.current.duration || 0))
  }, [])

  const seekPct = useCallback((pct) => {
    if (audioRef.current.duration)
      audioRef.current.currentTime = pct * audioRef.current.duration
  }, [])

  const skip = useCallback((delta) => {
    seek(audioRef.current.currentTime + delta)
  }, [seek])

  return { playing, currentTime, duration, loadSrc, togglePlay, seek, seekPct, skip }
}
