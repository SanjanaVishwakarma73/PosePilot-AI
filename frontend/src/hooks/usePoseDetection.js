import { useCallback, useEffect, useRef, useState } from 'react'
import {
  createPosePilotLandmarker,
  extractPoseDetection,
} from '../services/poseLandmarker'
import { createLandmarkSmoother } from '../utils/landmarkSmoothing'
import {
  createFeedbackStabilizer,
  generatePoseFeedback,
} from '../utils/poseFeedback'
import { analyzePoseGeometry, DEFAULT_MIN_VISIBILITY } from '../utils/poseGeometry'

const UI_UPDATE_INTERVAL_MS = 200
const DEFAULT_POSE_INTERVAL_MS = 60

export function usePoseDetection({
  videoRef,
  isCameraActive,
  selectedDeviceId = '',
  mirrored = true,
  enabled = true,
  inferenceIntervalMs = DEFAULT_POSE_INTERVAL_MS,
  minVisibility = DEFAULT_MIN_VISIBILITY,
  sharedBusyRef = null,
}) {
  const [modelState, setModelState] = useState({
    status: 'idle',
    delegate: null,
    error: null,
  })
  const [telemetry, setTelemetry] = useState({
    personDetected: false,
    visibleCount: 0,
    avgVisibility: 0,
    fullBodyVisible: false,
    fps: 0,
    latencyMs: 0,
    geometry: null,
    feedback: [
      {
        id: 'standby',
        tone: 'neutral',
        message: 'Start the camera to begin live pose estimation.',
      },
    ],
  })

  const mirroredRef = useRef(mirrored)
  const minVisRef = useRef(minVisibility)
  const intervalRef = useRef(inferenceIntervalMs)
  const sharedBusyLocalRef = useRef(false)
  const busyLockRef = sharedBusyRef || sharedBusyLocalRef

  const landmarksRef = useRef(null)
  const subscribersRef = useRef(new Set())

  const lastTimestampRef = useRef(0)
  const lastInferAtRef = useRef(0)
  const lastVideoTimeRef = useRef(-1)
  const lastUiSyncAtRef = useRef(0)
  const isInferringRef = useRef(false)
  const inferTimestampsRef = useRef([])

  const smootherRef = useRef(createLandmarkSmoother({ alpha: 0.45 }))
  const feedbackStabilizerRef = useRef(createFeedbackStabilizer({ minHoldMs: 450 }))

  useEffect(() => {
    mirroredRef.current = mirrored
  }, [mirrored])

  useEffect(() => {
    minVisRef.current = minVisibility
  }, [minVisibility])

  useEffect(() => {
    intervalRef.current = inferenceIntervalMs
  }, [inferenceIntervalMs])

  const notifySubscribers = useCallback((landmarks) => {
    landmarksRef.current = landmarks
    for (const cb of subscribersRef.current) {
      cb(landmarks)
    }
  }, [])

  const subscribeLandmarks = useCallback((listener) => {
    subscribersRef.current.add(listener)
    listener(landmarksRef.current)
    return () => {
      subscribersRef.current.delete(listener)
    }
  }, [])

  // Reset smoothing whenever camera device changes.
  useEffect(() => {
    smootherRef.current.reset()
    feedbackStabilizerRef.current.reset()
    lastVideoTimeRef.current = -1
    notifySubscribers(null)
  }, [notifySubscribers, selectedDeviceId])

  useEffect(() => {
    const smoother = smootherRef.current
    const feedbackStabilizer = feedbackStabilizerRef.current

    if (!enabled || !isCameraActive) {
      smoother.reset()
      feedbackStabilizer.reset()
      inferTimestampsRef.current = []
      lastVideoTimeRef.current = -1
      notifySubscribers(null)
      return
    }

    let cancelled = false
    let landmarker = null
    let rafId = null

    const runLoop = () => {
      if (cancelled) return
      rafId = window.requestAnimationFrame(runLoop)

      const now = performance.now()
      if (
        isInferringRef.current ||
        busyLockRef.current ||
        now - lastInferAtRef.current < intervalRef.current
      ) {
        return
      }

      const videoEl = videoRef.current
      if (
        !landmarker ||
        !videoEl ||
        videoEl.readyState < 2 ||
        !videoEl.videoWidth ||
        !videoEl.videoHeight
      ) {
        return
      }

      // Skip duplicate video frames when camera FPS is lower than RAF tick rate.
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
        const timestampMs = Math.max(
          lastTimestampRef.current + 1,
          Math.round(now),
        )
        lastTimestampRef.current = timestampMs

        const t0 = performance.now()
        const result = landmarker.detectForVideo(videoEl, timestampMs)
        const latencyMs = Math.round((performance.now() - t0) * 10) / 10

        const inferTimes = inferTimestampsRef.current
        inferTimes.push(now)
        while (inferTimes.length > 1 && now - inferTimes[0] > 1500) {
          inferTimes.shift()
        }
        const fps =
          inferTimes.length >= 2
            ? Math.round(
                ((inferTimes.length - 1) * 1000) /
                  Math.max(1, inferTimes[inferTimes.length - 1] - inferTimes[0]),
              )
            : 0

        const extraction = extractPoseDetection(result)
        let smoothed = null
        let geometry = null

        if (extraction.detected) {
          smoothed = smoother.smooth(extraction.landmarks)
          geometry = analyzePoseGeometry(smoothed, {
            minVisibility: minVisRef.current,
          })
        } else {
          smoother.reset()
        }

        // Draw live skeleton immediately without waiting for React re-renders.
        notifySubscribers(smoothed)

        const rawFeedback = generatePoseFeedback(geometry, {
          mirrored: mirroredRef.current,
        })
        const stableFeedback = feedbackStabilizer.update(rawFeedback, now)

        if (now - lastUiSyncAtRef.current >= UI_UPDATE_INTERVAL_MS) {
          lastUiSyncAtRef.current = now
          setTelemetry({
            personDetected: Boolean(geometry && geometry.visibleCount >= 5),
            visibleCount: geometry?.visibleCount || 0,
            avgVisibility: geometry?.avgVisibility || 0,
            fullBodyVisible: Boolean(geometry?.framing?.fullBodyVisible),
            fps,
            latencyMs,
            geometry,
            feedback: stableFeedback,
          })
        }
      } catch (err) {
        setModelState((prev) => ({
          ...prev,
          status: 'error',
          error: err?.message || 'Pose inference encountered an error.',
        }))
      } finally {
        isInferringRef.current = false
        busyLockRef.current = false
      }
    }

    Promise.resolve().then(async () => {
      if (cancelled) return
      setModelState({ status: 'loading', delegate: null, error: null })

      try {
        const created = await createPosePilotLandmarker()
        if (cancelled) {
          created.landmarker.close()
          return
        }
        landmarker = created.landmarker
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
            err?.message || 'Unable to initialize MediaPipe Pose Landmarker.',
        })
      }
    })

    return () => {
      cancelled = true
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      if (landmarker) {
        try {
          landmarker.close()
        } catch {
          // Ignore close errors during teardown.
        }
      }
      isInferringRef.current = false
      busyLockRef.current = false
      smoother.reset()
      feedbackStabilizer.reset()
      inferTimestampsRef.current = []
      lastVideoTimeRef.current = -1
      notifySubscribers(null)
    }
  }, [busyLockRef, enabled, isCameraActive, notifySubscribers, videoRef])

  const active = enabled && isCameraActive
  return {
    modelStatus: active ? modelState.status : 'idle',
    modelError: active ? modelState.error : null,
    delegate: active ? modelState.delegate : null,
    personDetected: active ? telemetry.personDetected : false,
    visibleCount: active ? telemetry.visibleCount : 0,
    avgVisibility: active ? telemetry.avgVisibility : 0,
    fullBodyVisible: active ? telemetry.fullBodyVisible : false,
    fps: active ? telemetry.fps : 0,
    latencyMs: active ? telemetry.latencyMs : 0,
    geometry: active ? telemetry.geometry : null,
    feedback: active
      ? telemetry.feedback
      : [
          {
            id: 'standby',
            tone: 'neutral',
            message: isCameraActive
              ? 'Pose detection is paused.'
              : 'Start the camera to begin real-time body landmark detection.',
          },
        ],
    subscribeLandmarks,
  }
}
