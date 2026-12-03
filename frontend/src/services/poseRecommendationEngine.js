import { evaluatePoseCompatibility, inferCameraContext } from '../utils/poseCompatibility.js'
import {
  DEFAULT_RECOMMENDATION_WEIGHTS,
  rankPoseRecommendations,
} from '../utils/recommendationRanking.js'

export function generatePoseRecommendations({
  poses = [],
  referenceSpecs = {},
  features = null,
  videoInfo = null,
  preferences = {},
  history = {},
  savedPoseIds = [],
  weights = DEFAULT_RECOMMENDATION_WEIGHTS,
  topK = 5,
  excludeDisliked = false,
} = {}) {
  const t0 = performance.now()

  if (!Array.isArray(poses) || poses.length === 0) {
    return {
      recommendations: [],
      alternatives: [],
      cameraContext: inferCameraContext(features, videoInfo),
      processingTimeMs: 0,
    }
  }

  const cameraContext = inferCameraContext(features, videoInfo)
  const dislikedSet = new Set(history?.dislikedPoseIds || [])

  const evaluated = []
  const blockedAlternatives = []

  for (const pose of poses) {
    if (excludeDisliked && dislikedSet.has(pose.id)) {
      continue
    }

    const refSpec = referenceSpecs[pose.id] || null
    const candidate = evaluatePoseCompatibility(pose, refSpec, {
      preferences,
      history,
      savedPoseIds,
      allPoses: poses,
      allRefSpecs: referenceSpecs,
      cameraContext,
      features,
    })

    if (candidate.framingBlocked) {
      blockedAlternatives.push(candidate)
    } else {
      evaluated.push(candidate)
    }
  }

  const recommendations = rankPoseRecommendations(evaluated, {
    weights,
    cameraContext,
    preferences,
    topK,
  })

  // Provide framing-safe alternatives if strict filters/framing leave fewer than 3 matches.
  const alternatives =
    recommendations.length < 3 && blockedAlternatives.length > 0
      ? rankPoseRecommendations(blockedAlternatives, {
          weights,
          cameraContext,
          preferences,
          topK: 3,
        })
      : []

  const processingTimeMs = Math.round((performance.now() - t0) * 100) / 100

  return {
    recommendations,
    alternatives,
    cameraContext,
    processingTimeMs,
  }
}
