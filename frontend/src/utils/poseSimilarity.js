import { POSE_INDEX } from './poseGeometry.js'
import { mirrorNormalizedLandmarks } from './poseNormalization.js'

export const JOINT_TO_LANDMARK_INDEX = {
  leftElbow: POSE_INDEX.LEFT_ELBOW,
  rightElbow: POSE_INDEX.RIGHT_ELBOW,
  leftShoulder: POSE_INDEX.LEFT_SHOULDER,
  rightShoulder: POSE_INDEX.RIGHT_SHOULDER,
  leftHip: POSE_INDEX.LEFT_HIP,
  rightHip: POSE_INDEX.RIGHT_HIP,
  leftKnee: POSE_INDEX.LEFT_KNEE,
  rightKnee: POSE_INDEX.RIGHT_KNEE,
}

const MIRROR_JOINT_KEY = {
  leftElbow: 'rightElbow',
  rightElbow: 'leftElbow',
  leftShoulder: 'rightShoulder',
  rightShoulder: 'leftShoulder',
  leftHip: 'rightHip',
  rightHip: 'leftHip',
  leftKnee: 'rightKnee',
  rightKnee: 'leftKnee',
}

const LIMB_VECTORS = [
  [POSE_INDEX.LEFT_SHOULDER, POSE_INDEX.LEFT_ELBOW],
  [POSE_INDEX.LEFT_ELBOW, POSE_INDEX.LEFT_WRIST],
  [POSE_INDEX.RIGHT_SHOULDER, POSE_INDEX.RIGHT_ELBOW],
  [POSE_INDEX.RIGHT_ELBOW, POSE_INDEX.RIGHT_WRIST],
  [POSE_INDEX.LEFT_HIP, POSE_INDEX.LEFT_KNEE],
  [POSE_INDEX.LEFT_KNEE, POSE_INDEX.LEFT_ANKLE],
  [POSE_INDEX.RIGHT_HIP, POSE_INDEX.RIGHT_KNEE],
  [POSE_INDEX.RIGHT_KNEE, POSE_INDEX.RIGHT_ANKLE],
]

function swapLeftRightJointMap(map) {
  if (!map) return {}
  const swapped = {}
  for (const [key, value] of Object.entries(map)) {
    const mappedKey = MIRROR_JOINT_KEY[key] || key
    swapped[mappedKey] = value
  }
  return swapped
}

function checkRequiredVisibility(features, requiredVisibility) {
  const framing = features?.visibility?.framing
  if (!framing) {
    return { sufficient: false, missingRegions: ['body'] }
  }

  const missingRegions = []
  if (!framing.hasShoulders) {
    missingRegions.push('shoulders')
  }

  if (requiredVisibility === 'three_quarter' || requiredVisibility === 'full_body') {
    if (!framing.hasHips) {
      missingRegions.push('hips')
    }
  }

  if (requiredVisibility === 'full_body') {
    if (framing.feetOutsideFrame) {
      missingRegions.push('feet')
    }
  }

  return {
    sufficient: missingRegions.length === 0,
    missingRegions,
  }
}

function computeVectorCosineSimilarity(userNorm, refNorm) {
  if (!Array.isArray(userNorm) || !Array.isArray(refNorm)) {
    return null
  }

  let limbSimilaritySum = 0
  let limbCount = 0

  for (const [startIdx, endIdx] of LIMB_VECTORS) {
    const u1 = userNorm[startIdx]
    const u2 = userNorm[endIdx]
    const r1 = refNorm[startIdx]
    const r2 = refNorm[endIdx]

    if (!u1?.valid || !u2?.valid || !r1?.valid || !r2?.valid) continue

    const ux = u2.x - u1.x
    const uy = u2.y - u1.y
    const rx = r2.x - r1.x
    const ry = r2.y - r1.y

    const uLen = Math.hypot(ux, uy)
    const rLen = Math.hypot(rx, ry)
    if (uLen < 1e-4 || rLen < 1e-4) continue

    const cos = Math.max(-1, Math.min(1, (ux * rx + uy * ry) / (uLen * rLen)))
    // Orthogonal or opposite limb directions (cos <= 0) score 0; squared falloff sharpens angular mismatch.
    const positiveCos = Math.max(0, cos)
    limbSimilaritySum += positiveCos * positiveCos * 100
    limbCount += 1
  }

  if (limbCount < 2) {
    return null
  }

  return Math.round((limbSimilaritySum / limbCount) * 10) / 10
}

function computeNormalizedEuclideanScore(userNorm, refNorm) {
  if (!Array.isArray(userNorm) || !Array.isArray(refNorm)) {
    return { score: null, meanDistance: null }
  }

  let sumDist = 0
  let count = 0

  for (let i = 0; i < refNorm.length; i += 1) {
    const r = refNorm[i]
    const u = userNorm[i]
    if (!r?.valid || !u?.valid) continue
    sumDist += Math.hypot(u.x - r.x, u.y - r.y)
    count += 1
  }

  if (count < 4) {
    return { score: null, meanDistance: null }
  }

  const meanDistance = sumDist / count
  const score = Math.round(100 * Math.exp(-2.2 * meanDistance) * 10) / 10
  return {
    score,
    meanDistance: Math.round(meanDistance * 1000) / 1000,
  }
}

function evaluateSingleOrientation(features, referenceSpec, mirroredMatch) {
  const targetAngles = mirroredMatch
    ? swapLeftRightJointMap(referenceSpec.targetAngles)
    : referenceSpec.targetAngles || {}

  const jointWeights = mirroredMatch
    ? swapLeftRightJointMap(referenceSpec.jointWeights)
    : referenceSpec.jointWeights || {}

  const tolerances = mirroredMatch
    ? swapLeftRightJointMap(referenceSpec.tolerances)
    : referenceSpec.tolerances || {}

  const refNormalized = mirroredMatch
    ? mirrorNormalizedLandmarks(referenceSpec.targetNormalizedLandmarks)
    : referenceSpec.targetNormalizedLandmarks

  const userAngles = features.angles || {}
  const jointComparisons = {}
  const jointStatuses = {}

  let weightedScoreSum = 0
  let weightSum = 0

  for (const [jointKey, targetAngle] of Object.entries(targetAngles)) {
    if (typeof targetAngle !== 'number') continue
    const landmarkIndex = JOINT_TO_LANDMARK_INDEX[jointKey]
    const actualAngle = userAngles[jointKey]
    const tolerance = tolerances[jointKey] || 22
    const weight = jointWeights[jointKey] || 1

    if (actualAngle === null || actualAngle === undefined) {
      jointComparisons[jointKey] = {
        actual: null,
        target: targetAngle,
        diff: null,
        absDiff: null,
        tolerance,
        score: null,
        status: 'uncertain',
      }
      if (landmarkIndex !== undefined) {
        jointStatuses[landmarkIndex] = 'uncertain'
      }
      continue
    }

    const diff = Math.round((actualAngle - targetAngle) * 10) / 10
    const absDiff = Math.abs(diff)
    const safeTol = Math.max(5, tolerance)
    let score
    if (absDiff <= safeTol) {
      // Smooth 100 -> 80 curve within joint-specific tolerance.
      const norm = absDiff / safeTol
      score = Math.round(100 * Math.exp(-0.223 * norm * norm) * 10) / 10
    } else {
      // Steep decay outside tolerance so large mismatches drop clearly.
      const over = (absDiff - safeTol) / safeTol
      score = Math.round(80 * Math.exp(-1.35 * over) * 10) / 10
    }
    const status = absDiff <= tolerance ? 'within_tolerance' : 'needs_adjustment'

    jointComparisons[jointKey] = {
      actual: actualAngle,
      target: targetAngle,
      diff,
      absDiff,
      tolerance,
      weight,
      score,
      status,
    }

    if (landmarkIndex !== undefined) {
      jointStatuses[landmarkIndex] = status
    }

    weightedScoreSum += score * weight
    weightSum += weight
  }

  const angleSimilarity =
    weightSum > 0 ? Math.round((weightedScoreSum / weightSum) * 10) / 10 : null

  const userNorm = features.normalized?.landmarks || null
  const cosineSimilarity = computeVectorCosineSimilarity(userNorm, refNormalized)
  const euclidean = computeNormalizedEuclideanScore(userNorm, refNormalized)

  // Combine angle similarity with normalized vector/Euclidean similarity when available.
  const parts = []
  if (angleSimilarity !== null) parts.push({ val: angleSimilarity, w: 0.65 })
  if (cosineSimilarity !== null) parts.push({ val: cosineSimilarity, w: 0.2 })
  if (euclidean.score !== null) parts.push({ val: euclidean.score, w: 0.15 })

  const totalW = parts.reduce((acc, p) => acc + p.w, 0)
  const combinedJointScore =
    totalW > 0
      ? Math.round(
          (parts.reduce((acc, p) => acc + p.val * p.w, 0) / totalW) * 10,
        ) / 10
      : null

  return {
    mirroredMatch,
    angleSimilarity,
    cosineSimilarity,
    euclideanScore: euclidean.score,
    meanEuclideanDistance: euclidean.meanDistance,
    combinedJointScore,
    jointComparisons,
    jointStatuses,
    referenceNormalizedLandmarks: refNormalized,
  }
}

export function comparePoseToReference(features, referenceSpec) {
  if (!features || !referenceSpec) {
    return null
  }

  const visibilityCheck = checkRequiredVisibility(
    features,
    referenceSpec.requiredVisibility,
  )

  if (!visibilityCheck.sufficient) {
    return {
      status: 'insufficient_visibility',
      missingRegions: visibilityCheck.missingRegions,
      jointStatuses: {},
      jointComparisons: {},
    }
  }

  const direct = evaluateSingleOrientation(features, referenceSpec, false)
  let best = direct

  if (referenceSpec.allowMirroredMatch) {
    const mirroredEval = evaluateSingleOrientation(features, referenceSpec, true)
    if (
      (mirroredEval.combinedJointScore ?? -1) >
      (direct.combinedJointScore ?? -1)
    ) {
      best = mirroredEval
    }
  }

  if (best.combinedJointScore === null) {
    return {
      status: 'insufficient_visibility',
      missingRegions: ['visible key joints'],
      jointStatuses: best.jointStatuses,
      jointComparisons: best.jointComparisons,
    }
  }

  return {
    status: 'ready',
    missingRegions: [],
    ...best,
  }
}
