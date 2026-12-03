import { POSE_INDEX } from './poseGeometry.js'
import { comparePoseToReference } from './poseSimilarity.js'

const DIFFICULTY_RANK = {
  Beginner: 0,
  Intermediate: 1,
  Advanced: 2,
}

const LIMB_PAIRS = [
  [POSE_INDEX.LEFT_SHOULDER, POSE_INDEX.LEFT_ELBOW],
  [POSE_INDEX.LEFT_ELBOW, POSE_INDEX.LEFT_WRIST],
  [POSE_INDEX.RIGHT_SHOULDER, POSE_INDEX.RIGHT_ELBOW],
  [POSE_INDEX.RIGHT_ELBOW, POSE_INDEX.RIGHT_WRIST],
  [POSE_INDEX.LEFT_HIP, POSE_INDEX.LEFT_KNEE],
  [POSE_INDEX.LEFT_KNEE, POSE_INDEX.LEFT_ANKLE],
  [POSE_INDEX.RIGHT_HIP, POSE_INDEX.RIGHT_KNEE],
  [POSE_INDEX.RIGHT_KNEE, POSE_INDEX.RIGHT_ANKLE],
]

/**
 * Infers observable camera & posture context from live Pose Landmarker features
 * without fabricating unsupported claims or sensitive attributes.
 */
export function inferCameraContext(features, videoInfo = null) {
  const orientation =
    videoInfo?.width && videoInfo?.height
      ? videoInfo.width >= videoInfo.height
        ? 'landscape'
        : 'portrait'
      : null

  if (!features || (features.visibility?.visibleCount || 0) < 5) {
    return {
      cameraActive: Boolean(videoInfo?.width),
      hasPerson: false,
      upperBodyVisible: false,
      lowerBodyVisible: false,
      fullBodyVisible: false,
      inferredPoseType: 'uncertain',
      orientation,
    }
  }

  const framing = features.visibility?.framing || {}
  const angles = features.angles || {}
  const normLandmarks = features.normalized?.landmarks || []

  const upperBodyVisible = Boolean(framing.hasShoulders)
  const lowerBodyVisible = Boolean(!framing.feetOutsideFrame || framing.hasBothFeet)
  const fullBodyVisible = Boolean(framing.fullBodyVisible)

  // Check if knees/hips are sufficiently visible to estimate standing vs sitting.
  const kneeAngles = [angles.leftKnee, angles.rightKnee].filter(
    (v) => v !== null && v !== undefined,
  )
  const hipAngles = [angles.leftHip, angles.rightHip].filter(
    (v) => v !== null && v !== undefined,
  )
  const ankles = [
    normLandmarks[POSE_INDEX.LEFT_ANKLE],
    normLandmarks[POSE_INDEX.RIGHT_ANKLE],
  ].filter((lm) => lm?.valid)

  let inferredPoseType = 'uncertain'
  if (kneeAngles.length > 0 && hipAngles.length > 0) {
    const avgKnee = kneeAngles.reduce((a, b) => a + b, 0) / kneeAngles.length
    const avgHip = hipAngles.reduce((a, b) => a + b, 0) / hipAngles.length
    const maxAnkleY =
      ankles.length > 0 ? Math.max(...ankles.map((a) => a.y)) : null

    if (
      avgKnee < 138 ||
      avgHip < 138 ||
      (maxAnkleY !== null && maxAnkleY < 0.96)
    ) {
      inferredPoseType = 'sitting'
    } else if (avgKnee >= 150 && avgHip >= 150) {
      inferredPoseType = 'standing'
    }
  } else if (upperBodyVisible && !lowerBodyVisible) {
    inferredPoseType = 'upper-body'
  }

  return {
    cameraActive: true,
    hasPerson: true,
    upperBodyVisible,
    lowerBodyVisible,
    fullBodyVisible,
    inferredPoseType,
    orientation,
  }
}

/**
 * Content-based similarity between two authored reference pose specs using
 * limb-vector cosine similarity and normalized landmark Euclidean distance.
 */
export function computeReferenceToReferenceSimilarity(specA, specB) {
  const normA = specA?.targetNormalizedLandmarks
  const normB = specB?.targetNormalizedLandmarks
  if (!Array.isArray(normA) || !Array.isArray(normB)) {
    return 0
  }

  let cosSum = 0
  let cosCount = 0

  for (const [startIdx, endIdx] of LIMB_PAIRS) {
    const a1 = normA[startIdx]
    const a2 = normA[endIdx]
    const b1 = normB[startIdx]
    const b2 = normB[endIdx]
    if (!a1?.valid || !a2?.valid || !b1?.valid || !b2?.valid) continue

    const ax = a2.x - a1.x
    const ay = a2.y - a1.y
    const bx = b2.x - b1.x
    const by = b2.y - b1.y
    const lenA = Math.hypot(ax, ay)
    const lenB = Math.hypot(bx, by)
    if (lenA < 1e-4 || lenB < 1e-4) continue

    const cos = Math.max(-1, Math.min(1, (ax * bx + ay * by) / (lenA * lenB)))
    cosSum += Math.max(0, cos) * 100
    cosCount += 1
  }

  let distSum = 0
  let distCount = 0
  for (let i = 0; i < normA.length; i += 1) {
    if (!normA[i]?.valid || !normB[i]?.valid) continue
    distSum += Math.hypot(normA[i].x - normB[i].x, normA[i].y - normB[i].y)
    distCount += 1
  }

  const cosScore = cosCount > 0 ? cosSum / cosCount : 50
  const eucScore =
    distCount > 0 ? 100 * Math.exp(-1.6 * (distSum / distCount)) : 50

  return Math.round(0.6 * cosScore + 0.4 * eucScore)
}

export function computeStyleCompatibility(pose, preferences) {
  const preferredStyle = preferences?.photographyStyle || 'any'
  if (preferredStyle === 'any') {
    return null
  }
  if (pose.style === preferredStyle) {
    return 100
  }
  if (Array.isArray(pose.styleTags) && pose.styleTags.includes(preferredStyle)) {
    return 78
  }
  return 24
}

export function computeDifficultyCompatibility(pose, preferences) {
  const prefDiff = preferences?.difficulty || 'any'
  if (prefDiff === 'any') {
    return null
  }
  const normalizedPref =
    prefDiff.charAt(0).toUpperCase() + prefDiff.slice(1).toLowerCase()
  const poseRank = DIFFICULTY_RANK[pose.difficulty]
  const prefRank = DIFFICULTY_RANK[normalizedPref]

  if (poseRank === undefined || prefRank === undefined) {
    return null
  }
  const diff = Math.abs(poseRank - prefRank)
  if (diff === 0) return 100
  if (diff === 1) return 55
  return 18
}

export function computeFramingCompatibility(pose, preferences, cameraContext) {
  const checks = []

  // 1) Explicit framing preference
  const prefFraming = preferences?.framing || 'any'
  if (prefFraming !== 'any') {
    if (pose.framingType === prefFraming) {
      checks.push(100)
    } else if (
      (prefFraming === 'half-body' && pose.framingType === 'close-up') ||
      (prefFraming === 'close-up' && pose.framingType === 'half-body')
    ) {
      checks.push(60)
    } else {
      checks.push(22)
    }
  }

  // 2) Explicit poseType preference
  const prefPoseType = preferences?.poseType || 'any'
  if (prefPoseType !== 'any') {
    checks.push(pose.poseType === prefPoseType ? 100 : 25)
  }

  // 3) Explicit orientation preference
  const prefOrientation = preferences?.orientation || 'any'
  if (prefOrientation !== 'any') {
    checks.push(pose.orientation === prefOrientation ? 100 : 45)
  }

  // 4) Live camera framing & body context compatibility
  let framingBlocked = false
  if (cameraContext?.hasPerson) {
    const needsFullBody = pose.framingType === 'full-body'
    const explicitFullBodyRequest = prefFraming === 'full-body'

    if (
      needsFullBody &&
      !cameraContext.fullBodyVisible &&
      !cameraContext.lowerBodyVisible
    ) {
      if (preferences?.respectCameraFraming !== false && !explicitFullBodyRequest) {
        framingBlocked = true
      }
      checks.push(18)
    } else if (!needsFullBody && cameraContext.upperBodyVisible) {
      checks.push(96)
    } else if (needsFullBody && cameraContext.fullBodyVisible) {
      checks.push(100)
    }

    if (cameraContext.inferredPoseType === 'sitting') {
      checks.push(pose.poseType === 'sitting' ? 100 : pose.poseType === 'upper-body' ? 82 : 35)
    } else if (cameraContext.inferredPoseType === 'standing') {
      checks.push(pose.poseType === 'standing' ? 100 : pose.poseType === 'upper-body' ? 86 : 38)
    } else if (cameraContext.inferredPoseType === 'upper-body') {
      checks.push(pose.poseType === 'upper-body' ? 100 : pose.framingType === 'half-body' ? 84 : 20)
    }

    if (cameraContext.orientation) {
      checks.push(pose.orientation === cameraContext.orientation ? 95 : 68)
    }
  }

  if (checks.length === 0) {
    return { score: null, framingBlocked }
  }

  const avg = Math.round(checks.reduce((a, b) => a + b, 0) / checks.length)
  return { score: avg, framingBlocked }
}

export function computeHistoryPreferenceScore(
  pose,
  refSpec,
  { history, savedPoseIds = [], allPoses = [], allRefSpecs = {} },
) {
  const likedIds = history?.likedPoseIds || []
  const dislikedIds = history?.dislikedPoseIds || []
  const attemptedIds = history?.attemptedPoseIds || []

  if (dislikedIds.includes(pose.id)) {
    return { score: 8, reasonTag: 'disliked' }
  }

  const positiveIds = Array.from(new Set([...savedPoseIds, ...likedIds]))
  const hasAnyHistory = positiveIds.length > 0 || attemptedIds.length > 0

  if (!hasAnyHistory) {
    return { score: null, reasonTag: null }
  }

  const positivePoses = allPoses.filter((p) => positiveIds.includes(p.id))
  const favoriteCategories = new Set(positivePoses.map((p) => p.category))
  const favoriteStyles = new Set(positivePoses.map((p) => p.style))

  let similaritySum = 0
  let similarityCount = 0
  for (const favId of positiveIds) {
    if (favId === pose.id) continue
    const favSpec = allRefSpecs[favId]
    if (favSpec && refSpec) {
      similaritySum += computeReferenceToReferenceSimilarity(refSpec, favSpec)
      similarityCount += 1
    }
  }

  const contentSimilarity =
    similarityCount > 0 ? similaritySum / similarityCount : 55

  let score = contentSimilarity * 0.55

  if (favoriteCategories.has(pose.category)) {
    score += 24
  }
  if (favoriteStyles.has(pose.style)) {
    score += 14
  }
  if (savedPoseIds.includes(pose.id) || likedIds.includes(pose.id)) {
    score += 10
  } else if (attemptedIds.includes(pose.id)) {
    score += 6
  }

  const clamped = Math.max(0, Math.min(100, Math.round(score)))
  const reasonTag =
    favoriteCategories.has(pose.category) || similarityCount > 0
      ? 'saved_similarity'
      : 'history'

  return { score: clamped, reasonTag }
}

export function evaluatePoseCompatibility(
  pose,
  refSpec,
  {
    preferences,
    history,
    savedPoseIds,
    allPoses,
    allRefSpecs,
    cameraContext,
    features,
  },
) {
  let currentPoseScore = null
  if (cameraContext?.hasPerson && features && refSpec) {
    const cmp = comparePoseToReference(features, refSpec)
    if (cmp?.status === 'ready' && typeof cmp.combinedJointScore === 'number') {
      currentPoseScore = Math.round(cmp.combinedJointScore)
    }
  }

  const styleScore = computeStyleCompatibility(pose, preferences)
  const difficultyScore = computeDifficultyCompatibility(pose, preferences)
  const framingEval = computeFramingCompatibility(pose, preferences, cameraContext)
  const historyEval = computeHistoryPreferenceScore(pose, refSpec, {
    history,
    savedPoseIds,
    allPoses,
    allRefSpecs,
  })

  return {
    pose,
    refSpec,
    framingBlocked: framingEval.framingBlocked,
    componentScores: {
      currentPose: currentPoseScore,
      style: styleScore,
      framing: framingEval.score,
      difficulty: difficultyScore,
      history: historyEval.score,
    },
    historyReasonTag: historyEval.reasonTag,
  }
}
