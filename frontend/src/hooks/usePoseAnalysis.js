import { useCallback, useEffect, useRef, useState } from 'react'
import { getReferencePoseFeature } from '../data/referencePoseFeatures'
import {
  createCorrectiveFeedbackDebouncer,
  generateCorrectiveFeedback,
} from '../utils/correctiveFeedback'
import {
  createPoseStabilityTracker,
  extractPoseFeatures,
} from '../utils/poseFeatureExtraction'
import {
  createScoreSmoother,
  computePoseScore,
  DEFAULT_SCORING_WEIGHTS,
} from '../utils/poseScoring'
import { comparePoseToReference } from '../utils/poseSimilarity'

const ANALYSIS_UI_INTERVAL_MS = 180

const STANDBY_SCORE = {
  status: 'unavailable',
  reason: 'camera_offline',
  overallScore: null,
  label: 'Not Analyzed',
  components: null,
}

export function usePoseAnalysis({
  poseDetection,
  videoRef,
  isCameraActive,
  mirrored = true,
  selectedPose = null,
  weights = DEFAULT_SCORING_WEIGHTS,
}) {
  const referenceSpec = getReferencePoseFeature(selectedPose?.id)

  const [analysisState, setAnalysisState] = useState({
    scoreResult: STANDBY_SCORE,
    comparison: null,
    features: null,
    feedback: [
      {
        id: 'standby',
        tone: 'neutral',
        message: 'Start the camera for real-time pose analysis.',
      },
    ],
    analysisTimeMs: 0,
  })

  const overlayDataRef = useRef(null)
  const overlaySubscribersRef = useRef(new Set())

  const stabilityTrackerRef = useRef(createPoseStabilityTracker({ windowSize: 6 }))
  const scoreSmootherRef = useRef(createScoreSmoother({ alpha: 0.35 }))
  const feedbackDebouncerRef = useRef(
    createCorrectiveFeedbackDebouncer({ minHoldMs: 500 }),
  )
  const lastUiSyncRef = useRef(0)

  const referenceSpecRef = useRef(referenceSpec)
  const mirroredRef = useRef(mirrored)
  const weightsRef = useRef(weights)

  useEffect(() => {
    referenceSpecRef.current = referenceSpec
    scoreSmootherRef.current.reset()
    feedbackDebouncerRef.current.reset()
    lastUiSyncRef.current = 0
  }, [referenceSpec])

  useEffect(() => {
    mirroredRef.current = mirrored
  }, [mirrored])

  useEffect(() => {
    weightsRef.current = weights
  }, [weights])

  const notifyOverlaySubscribers = useCallback((payload) => {
    overlayDataRef.current = payload
    for (const cb of overlaySubscribersRef.current) {
      cb(payload)
    }
  }, [])

  const subscribeAnalysisOverlay = useCallback((listener) => {
    overlaySubscribersRef.current.add(listener)
    listener(overlayDataRef.current)
    return () => {
      overlaySubscribersRef.current.delete(listener)
    }
  }, [])

  const { subscribeLandmarks, modelStatus } = poseDetection

  useEffect(() => {
    const stabilityTracker = stabilityTrackerRef.current
    const scoreSmoother = scoreSmootherRef.current
    const feedbackDebouncer = feedbackDebouncerRef.current

    if (!isCameraActive || modelStatus !== 'ready') {
      stabilityTracker.reset()
      scoreSmoother.reset()
      feedbackDebouncer.reset()
      notifyOverlaySubscribers(null)
      return
    }

    const unsubscribe = subscribeLandmarks((landmarks) => {
      const t0 = performance.now()

      if (!Array.isArray(landmarks) || landmarks.length === 0) {
        stabilityTracker.reset()
        scoreSmoother.reset()
        notifyOverlaySubscribers(null)

        if (t0 - lastUiSyncRef.current >= ANALYSIS_UI_INTERVAL_MS) {
          lastUiSyncRef.current = t0
          const noPersonFb = generateCorrectiveFeedback(
            null,
            null,
            null,
            referenceSpecRef.current,
            { mirrored: mirroredRef.current },
          )
          const stabilized = feedbackDebouncer.update(noPersonFb, t0)
          setAnalysisState({
            scoreResult: {
              ...STANDBY_SCORE,
              reason: 'no_person',
            },
            comparison: null,
            features: null,
            feedback: stabilized.instructions,
            analysisTimeMs: Math.round((performance.now() - t0) * 100) / 100,
          })
        }
        return
      }

      const videoEl = videoRef.current
      const aspectRatio =
        videoEl?.videoWidth && videoEl?.videoHeight
          ? videoEl.videoWidth / videoEl.videoHeight
          : 16 / 9

      const preliminary = extractPoseFeatures(landmarks, {
        aspectRatio,
      })

      const stability = stabilityTracker.update(
        preliminary?.normalized?.landmarks || null,
      )

      const features = preliminary
        ? { ...preliminary, stability }
        : null

      const refSpec = referenceSpecRef.current
      const comparison =
        features && refSpec
          ? comparePoseToReference(features, refSpec)
          : null

      const rawScore = computePoseScore(features, comparison, refSpec, {
        weights: weightsRef.current,
        mirrored: mirroredRef.current,
      })
      const smoothedScore = scoreSmoother.smooth(rawScore)

      const rawFeedback = generateCorrectiveFeedback(
        features,
        comparison,
        smoothedScore,
        refSpec,
        { mirrored: mirroredRef.current, maxInstructions: 3 },
      )
      const stableFeedback = feedbackDebouncer.update(rawFeedback, t0)

      const analysisTimeMs = Math.round((performance.now() - t0) * 100) / 100

      // Push high-frequency overlay colors/arrows/reference landmarks immediately.
      notifyOverlaySubscribers({
        jointStatuses: comparison?.jointStatuses || {},
        directionalCues: stableFeedback.directionalCues || [],
        referenceNormalizedLandmarks:
          comparison?.referenceNormalizedLandmarks ||
          refSpec?.targetNormalizedLandmarks ||
          null,
        normalization: features?.normalized || null,
      })

      if (t0 - lastUiSyncRef.current >= ANALYSIS_UI_INTERVAL_MS) {
        lastUiSyncRef.current = t0
        setAnalysisState({
          scoreResult: smoothedScore,
          comparison,
          features,
          feedback: stableFeedback.instructions,
          analysisTimeMs,
        })
      }
    })

    return () => {
      unsubscribe()
      stabilityTracker.reset()
      scoreSmoother.reset()
      feedbackDebouncer.reset()
      notifyOverlaySubscribers(null)
    }
  }, [
    isCameraActive,
    modelStatus,
    notifyOverlaySubscribers,
    subscribeLandmarks,
    videoRef,
  ])

  const active = isCameraActive && modelStatus === 'ready'

  return {
    referenceSpec,
    scoreResult: active ? analysisState.scoreResult : STANDBY_SCORE,
    comparison: active ? analysisState.comparison : null,
    features: active ? analysisState.features : null,
    feedback: active
      ? analysisState.feedback
      : [
          {
            id: 'standby',
            tone: 'neutral',
            message: isCameraActive
              ? 'Loading pose analysis model...'
              : 'Start the camera for real-time pose analysis.',
          },
        ],
    analysisTimeMs: active ? analysisState.analysisTimeMs : 0,
    subscribeAnalysisOverlay,
  }
}
