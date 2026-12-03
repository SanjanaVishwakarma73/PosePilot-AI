import { useEffect, useRef, useState } from 'react'
import {
  createPosePilotGestureRecognizer,
  extractDetectedGesture,
} from '../services/gestureRecognizer'

const STABILITY_MS = 800
const RELEASE_DEBOUNCE_MS = 400
const INFERENCE_INTERVAL_MS = 90

export function useGestureRecognition({
  videoRef,
  isCameraActive,
  enabled,
  confidenceThreshold = 0.8,
  isCountdownActive = false,
  sharedBusyRef = null,
  onTriggerCountdown,
  onCancelCountdown,
}) {
  const [modelState, setModelState] = useState({
    status: 'idle',
    delegate: null,
    error: null,
  })
  const [detectedGesture, setDetectedGesture] = useState(null)
  const [internalPhase, setInternalPhase] = useState('listening')
  const [holdProgress, setHoldProgress] = useState(0)

  const thresholdRef = useRef(confidenceThreshold)
  const countdownActiveRef = useRef(isCountdownActive)
  const onTriggerRef = useRef(onTriggerCountdown)
  const onCancelRef = useRef(onCancelCountdown)

  const holdStartRef = useRef(null)
  const awaitingReleaseRef = useRef(false)
  const releaseStartRef = useRef(null)
  const lastTimestampRef = useRef(0)
  const lastInferAtRef = useRef(0)
  const lastVideoTimeRef = useRef(-1)
  const isInferringRef = useRef(false)
  const localBusyRef = useRef(false)
  const busyLockRef = sharedBusyRef || localBusyRef

  useEffect(() => {
    thresholdRef.current = confidenceThreshold
  }, [confidenceThreshold])

  useEffect(() => {
    countdownActiveRef.current = isCountdownActive
  }, [isCountdownActive])

  useEffect(() => {
    onTriggerRef.current = onTriggerCountdown
  }, [onTriggerCountdown])

  useEffect(() => {
    onCancelRef.current = onCancelCountdown
  }, [onCancelCountdown])

  useEffect(() => {
    if (!enabled || !isCameraActive) {
      holdStartRef.current = null
      awaitingReleaseRef.current = false
      releaseStartRef.current = null
      return
    }

    let cancelled = false
    let recognizer = null
    let rafId = null

    const runLoop = () => {
      if (cancelled) return
      rafId = window.requestAnimationFrame(runLoop)

      const now = performance.now()
      if (
        isInferringRef.current ||
        busyLockRef.current ||
        now - lastInferAtRef.current < INFERENCE_INTERVAL_MS
      ) {
        return
      }

      const videoEl = videoRef.current
      if (
        !recognizer ||
        !videoEl ||
        videoEl.readyState < 2 ||
        !videoEl.videoWidth ||
        !videoEl.videoHeight
      ) {
        return
      }

      if (
        videoEl.currentTime > 0 &&
        videoEl.currentTime === lastVideoTimeRef.current
      ) {
        return
      }

      isInferringRef.current = true
      busyLockRef.current = true
      lastInferAtRef.current = now
      lastVideoTimeRef.current = videoEl.currentTime

      try {
        // MediaPipe VIDEO mode requires strictly monotonic timestamps.
        const timestampMs = Math.max(
          lastTimestampRef.current + 1,
          Math.round(now),
        )
        lastTimestampRef.current = timestampMs

        const result = recognizer.recognizeForVideo(videoEl, timestampMs)
        const gesture = extractDetectedGesture(result)
        setDetectedGesture(gesture)

        const threshold = thresholdRef.current
        const isPointingUp =
          gesture?.name === 'Pointing_Up' && gesture.confidence >= threshold
        const isOpenPalm =
          gesture?.name === 'Open_Palm' && gesture.confidence >= threshold

        if (isOpenPalm && countdownActiveRef.current) {
          holdStartRef.current = null
          setHoldProgress(0)
          awaitingReleaseRef.current = true
          releaseStartRef.current = null
          setInternalPhase('cooldown_release')
          onCancelRef.current?.()
          return
        }

        if (countdownActiveRef.current) {
          // Allow the user to lower their hand and pose without interrupting countdown.
          holdStartRef.current = null
          setHoldProgress(0)
          setInternalPhase('countdown')
          return
        }

        if (awaitingReleaseRef.current) {
          if (isPointingUp) {
            releaseStartRef.current = null
            setInternalPhase('cooldown_release')
            return
          }

          if (releaseStartRef.current === null) {
            releaseStartRef.current = now
            setInternalPhase('cooldown_release')
            return
          }

          if (now - releaseStartRef.current < RELEASE_DEBOUNCE_MS) {
            setInternalPhase('cooldown_release')
            return
          }

          awaitingReleaseRef.current = false
          releaseStartRef.current = null
        }

        if (isPointingUp) {
          if (holdStartRef.current === null) {
            holdStartRef.current = now
          }
          const elapsed = now - holdStartRef.current
          const pct = Math.min(100, Math.round((elapsed / STABILITY_MS) * 100))
          setHoldProgress(pct)

          if (elapsed >= STABILITY_MS) {
            holdStartRef.current = null
            setHoldProgress(0)
            awaitingReleaseRef.current = true
            releaseStartRef.current = null
            setInternalPhase('countdown')
            onTriggerRef.current?.()
          } else {
            setInternalPhase('stabilizing')
          }
        } else {
          holdStartRef.current = null
          setHoldProgress(0)
          setInternalPhase('listening')
        }
      } catch (err) {
        setModelState((prev) => ({
          ...prev,
          status: 'error',
          error: err?.message || 'Gesture inference encountered an error.',
        }))
      } finally {
        isInferringRef.current = false
        busyLockRef.current = false
      }
    }

    Promise.resolve().then(async () => {
      if (cancelled) return
      setModelState({ status: 'loading', delegate: null, error: null })
      setDetectedGesture(null)
      setHoldProgress(0)
      setInternalPhase('listening')

      try {
        const created = await createPosePilotGestureRecognizer()
        if (cancelled) {
          created.recognizer.close()
          return
        }
        recognizer = created.recognizer
        setModelState({
          status: 'ready',
          delegate: created.delegate,
          error: null,
        })
        rafId = window.requestAnimationFrame(runLoop)
      } catch (err) {
        if (cancelled) return
        setModelState({
          status: 'error',
          delegate: null,
          error:
            err?.message ||
            'Unable to initialize MediaPipe Gesture Recognizer.',
        })
      }
    })

    return () => {
      cancelled = true
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      if (recognizer) {
        try {
          recognizer.close()
        } catch {
          // Ignore close errors during teardown.
        }
      }
      isInferringRef.current = false
      busyLockRef.current = false
      lastVideoTimeRef.current = -1
      holdStartRef.current = null
      awaitingReleaseRef.current = false
      releaseStartRef.current = null
    }
  }, [busyLockRef, enabled, isCameraActive, videoRef])

  const active = enabled && isCameraActive
  const modelStatus = active ? modelState.status : 'idle'
  const modelError = active ? modelState.error : null
  const delegate = active ? modelState.delegate : null
  const currentGesture = active ? detectedGesture : null
  const gesturePhase = !active
    ? 'disabled'
    : modelState.status === 'loading'
      ? 'loading'
      : modelState.status === 'error'
        ? 'error'
        : isCountdownActive
          ? 'countdown'
          : internalPhase

  return {
    modelStatus,
    modelError,
    delegate,
    detectedGesture: currentGesture,
    gesturePhase,
    holdProgress: active ? holdProgress : 0,
  }
}
