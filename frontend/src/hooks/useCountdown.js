import { useCallback, useEffect, useRef, useState } from 'react'
import { playCountdownTone } from '../utils/studioAudio'

export const COUNTDOWN_OPTIONS = [3, 5, 10]

export function useCountdown({ soundEnabled = true, onComplete } = {}) {
  const [duration, setDuration] = useState(3)
  const [secondsRemaining, setSecondsRemaining] = useState(0)
  const [isActive, setIsActive] = useState(false)

  const timerRef = useRef(null)
  const remainingRef = useRef(0)
  const soundEnabledRef = useRef(soundEnabled)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    soundEnabledRef.current = soundEnabled
  }, [soundEnabled])

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const cancelCountdown = useCallback(() => {
    clearTimer()
    remainingRef.current = 0
    setIsActive(false)
    setSecondsRemaining(0)
  }, [clearTimer])

  const startCountdown = useCallback(
    (overrideDuration) => {
      // Prevent duplicate countdown timers.
      if (timerRef.current !== null) return false

      const targetSeconds = COUNTDOWN_OPTIONS.includes(overrideDuration)
        ? overrideDuration
        : duration

      remainingRef.current = targetSeconds
      setSecondsRemaining(targetSeconds)
      setIsActive(true)

      if (soundEnabledRef.current) {
        playCountdownTone(targetSeconds)
      }

      timerRef.current = window.setInterval(() => {
        remainingRef.current -= 1

        if (remainingRef.current <= 0) {
          clearTimer()
          remainingRef.current = 0
          setIsActive(false)
          setSecondsRemaining(0)
          onCompleteRef.current?.()
          return
        }

        setSecondsRemaining(remainingRef.current)
        if (soundEnabledRef.current) {
          playCountdownTone(remainingRef.current)
        }
      }, 1000)

      return true
    },
    [clearTimer, duration],
  )

  useEffect(() => {
    return () => {
      clearTimer()
    }
  }, [clearTimer])

  return {
    duration,
    setDuration,
    secondsRemaining,
    isActive,
    startCountdown,
    cancelCountdown,
  }
}
