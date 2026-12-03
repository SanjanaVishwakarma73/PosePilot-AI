import { analyzePoseGeometry, isValidLandmark, POSE_INDEX } from './poseGeometry.js'
import { normalizePoseLandmarks } from './poseNormalization.js'

function getRelativePoint(normalizedLandmarks, index) {
  const pt = normalizedLandmarks?.[index]
  if (!pt || !pt.valid) return null
  return {
    x: Math.round(pt.x * 1000) / 1000,
    y: Math.round(pt.y * 1000) / 1000,
  }
}

export function createPoseStabilityTracker({ windowSize = 6 } = {}) {
  let history = []

  const update = (normalizedLandmarks) => {
    if (!Array.isArray(normalizedLandmarks)) {
      history = []
      return { score: 0, meanDisplacement: null }
    }

    const trackedIndices = [
      POSE_INDEX.NOSE,
      POSE_INDEX.LEFT_SHOULDER,
      POSE_INDEX.RIGHT_SHOULDER,
      POSE_INDEX.LEFT_ELBOW,
      POSE_INDEX.RIGHT_ELBOW,
      POSE_INDEX.LEFT_WRIST,
      POSE_INDEX.RIGHT_WRIST,
      POSE_INDEX.LEFT_HIP,
      POSE_INDEX.RIGHT_HIP,
    ]

    const sample = {}
    for (const idx of trackedIndices) {
      const lm = normalizedLandmarks[idx]
      if (lm && lm.valid && Number.isFinite(lm.x) && Number.isFinite(lm.y)) {
        sample[idx] = { x: lm.x, y: lm.y }
      }
    }

    history.push(sample)
    if (history.length > windowSize) {
      history.shift()
    }

    if (history.length < 2) {
      return { score: 85, meanDisplacement: 0 }
    }

    let totalDisp = 0
    let dispCount = 0

    for (let i = 1; i < history.length; i += 1) {
      const prev = history[i - 1]
      const curr = history[i]
      for (const idx of trackedIndices) {
        if (prev[idx] && curr[idx]) {
          totalDisp += Math.hypot(curr[idx].x - prev[idx].x, curr[idx].y - prev[idx].y)
          dispCount += 1
        }
      }
    }

    if (dispCount === 0) {
      return { score: 50, meanDisplacement: null }
    }

    const meanDisplacement = totalDisp / dispCount
    // Typical normalized per-frame jitter < 0.015 is very steady; > 0.09 indicates motion.
    const stabilityScore = Math.round(
      Math.max(0, Math.min(100, 100 * Math.exp(-12 * Math.max(0, meanDisplacement - 0.008)))),
    )

    return {
      score: stabilityScore,
      meanDisplacement: Math.round(meanDisplacement * 10000) / 10000,
    }
  }

  const reset = () => {
    history = []
  }

  return { update, reset }
}

export function extractPoseFeatures(
  landmarks,
  {
    aspectRatio = 1,
    minVisibility = 0.5,
    stability = null,
    existingGeometry = null,
  } = {},
) {
  const geometry =
    existingGeometry || analyzePoseGeometry(landmarks, { minVisibility })

  if (!geometry) {
    return null
  }

  const normalized = normalizePoseLandmarks(landmarks, {
    aspectRatio,
    minVisibility,
  })

  const normLandmarks = normalized?.landmarks || null

  // Relative wrist and ankle positions in hip-origin torso-scaled space.
  const relativePositions = {
    leftWrist: getRelativePoint(normLandmarks, POSE_INDEX.LEFT_WRIST),
    rightWrist: getRelativePoint(normLandmarks, POSE_INDEX.RIGHT_WRIST),
    leftAnkle: getRelativePoint(normLandmarks, POSE_INDEX.LEFT_ANKLE),
    rightAnkle: getRelativePoint(normLandmarks, POSE_INDEX.RIGHT_ANKLE),
  }

  // Body orientation indicators from projected shoulder span relative to torso length.
  let shoulderSpanRatio = null
  let facingIndicator = 'unknown'
  const lSh = normLandmarks?.[POSE_INDEX.LEFT_SHOULDER]
  const rSh = normLandmarks?.[POSE_INDEX.RIGHT_SHOULDER]

  if (lSh?.valid && rSh?.valid) {
    shoulderSpanRatio = Math.round(Math.hypot(lSh.x - rSh.x, lSh.y - rSh.y) * 100) / 100
    if (shoulderSpanRatio >= 0.48) {
      facingIndicator = 'frontal'
    } else if (shoulderSpanRatio >= 0.25) {
      facingIndicator = 'three_quarter'
    } else {
      facingIndicator = 'side_profile'
    }
  }

  let torsoLeanDirection = 'upright'
  if (
    lSh?.valid &&
    rSh?.valid &&
    normLandmarks?.[POSE_INDEX.LEFT_HIP]?.valid &&
    normLandmarks?.[POSE_INDEX.RIGHT_HIP]?.valid
  ) {
    const midShoulderX = (lSh.x + rSh.x) / 2
    if (midShoulderX > 0.08) torsoLeanDirection = 'leaning_positive_x'
    else if (midShoulderX < -0.08) torsoLeanDirection = 'leaning_negative_x'
  }

  const landmarkVisibilities = landmarks.map((lm) =>
    isValidLandmark(lm, minVisibility)
      ? typeof lm.visibility === 'number'
        ? lm.visibility
        : 1
      : 0,
  )

  return {
    geometry,
    normalized,
    angles: geometry.angles,
    alignment: geometry.alignment,
    relativePositions,
    orientation: {
      shoulderSpanRatio,
      facingIndicator,
      torsoLeanDirection,
    },
    boundingBox: geometry.boundingBox,
    center: geometry.center,
    visibility: {
      visibleCount: geometry.visibleCount,
      totalLandmarks: geometry.totalLandmarks,
      avgVisibility: geometry.avgVisibility,
      perLandmark: landmarkVisibilities,
      framing: geometry.framing,
    },
    stability: stability || { score: 80, meanDisplacement: null },
  }
}
