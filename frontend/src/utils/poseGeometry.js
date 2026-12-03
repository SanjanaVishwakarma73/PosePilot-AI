export const DEFAULT_MIN_VISIBILITY = 0.5
export const TOTAL_POSE_LANDMARKS = 33

export const POSE_INDEX = {
  NOSE: 0,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
}

function roundToOne(value) {
  return Math.round(value * 10) / 10
}

export function isValidLandmark(lm, minVisibility = DEFAULT_MIN_VISIBILITY) {
  if (!lm || !Number.isFinite(lm.x) || !Number.isFinite(lm.y)) {
    return false
  }
  if (typeof lm.visibility === 'number' && lm.visibility < minVisibility) {
    return false
  }
  if (typeof lm.presence === 'number' && lm.presence < minVisibility) {
    return false
  }
  return true
}

function isInFrameBounds(lm, margin = 0.02) {
  return (
    lm.x >= margin &&
    lm.x <= 1 - margin &&
    lm.y >= margin &&
    lm.y <= 1 - margin
  )
}

export function computeAngle2D(a, b, c) {
  if (
    !a ||
    !b ||
    !c ||
    !Number.isFinite(a.x) ||
    !Number.isFinite(a.y) ||
    !Number.isFinite(b.x) ||
    !Number.isFinite(b.y) ||
    !Number.isFinite(c.x) ||
    !Number.isFinite(c.y)
  ) {
    return null
  }

  const ux = a.x - b.x
  const uy = a.y - b.y
  const vx = c.x - b.x
  const vy = c.y - b.y

  const magU = Math.hypot(ux, uy)
  const magV = Math.hypot(vx, vy)
  if (magU < 1e-6 || magV < 1e-6) {
    return null
  }

  const cosTheta = Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (magU * magV)))
  const degrees = (Math.acos(cosTheta) * 180) / Math.PI
  return roundToOne(degrees)
}

export function computeSegmentTiltFromHorizontal(p1, p2) {
  if (
    !p1 ||
    !p2 ||
    !Number.isFinite(p1.x) ||
    !Number.isFinite(p1.y) ||
    !Number.isFinite(p2.x) ||
    !Number.isFinite(p2.y)
  ) {
    return null
  }

  const dx = p2.x - p1.x
  const dy = p2.y - p1.y
  if (Math.hypot(dx, dy) < 1e-6) {
    return null
  }

  let angle = Math.abs((Math.atan2(dy, dx) * 180) / Math.PI)
  if (angle > 90) {
    angle = 180 - angle
  }
  return roundToOne(angle)
}

function midpoint(a, b) {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  }
}

function safeJointAngle(landmarks, iA, iB, iC, minVisibility) {
  const a = landmarks[iA]
  const b = landmarks[iB]
  const c = landmarks[iC]
  if (
    !isValidLandmark(a, minVisibility) ||
    !isValidLandmark(b, minVisibility) ||
    !isValidLandmark(c, minVisibility)
  ) {
    return null
  }
  return computeAngle2D(a, b, c)
}

export function analyzePoseGeometry(
  landmarks,
  { minVisibility = DEFAULT_MIN_VISIBILITY } = {},
) {
  if (!Array.isArray(landmarks) || landmarks.length < TOTAL_POSE_LANDMARKS) {
    return null
  }

  let visibleCount = 0
  let visibilitySum = 0
  let visibilitySamples = 0

  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity

  for (let i = 0; i < TOTAL_POSE_LANDMARKS; i += 1) {
    const lm = landmarks[i]
    if (lm && typeof lm.visibility === 'number' && Number.isFinite(lm.visibility)) {
      visibilitySum += Math.max(0, Math.min(1, lm.visibility))
      visibilitySamples += 1
    }
    if (isValidLandmark(lm, minVisibility)) {
      visibleCount += 1
      if (lm.x < minX) minX = lm.x
      if (lm.x > maxX) maxX = lm.x
      if (lm.y < minY) minY = lm.y
      if (lm.y > maxY) maxY = lm.y
    }
  }

  if (visibleCount === 0) {
    return null
  }

  const avgVisibility =
    visibilitySamples > 0
      ? Math.round((visibilitySum / visibilitySamples) * 100) / 100
      : Math.round((visibleCount / TOTAL_POSE_LANDMARKS) * 100) / 100

  const angles = {
    leftElbow: safeJointAngle(
      landmarks,
      POSE_INDEX.LEFT_SHOULDER,
      POSE_INDEX.LEFT_ELBOW,
      POSE_INDEX.LEFT_WRIST,
      minVisibility,
    ),
    rightElbow: safeJointAngle(
      landmarks,
      POSE_INDEX.RIGHT_SHOULDER,
      POSE_INDEX.RIGHT_ELBOW,
      POSE_INDEX.RIGHT_WRIST,
      minVisibility,
    ),
    leftShoulder: safeJointAngle(
      landmarks,
      POSE_INDEX.LEFT_HIP,
      POSE_INDEX.LEFT_SHOULDER,
      POSE_INDEX.LEFT_ELBOW,
      minVisibility,
    ),
    rightShoulder: safeJointAngle(
      landmarks,
      POSE_INDEX.RIGHT_HIP,
      POSE_INDEX.RIGHT_SHOULDER,
      POSE_INDEX.RIGHT_ELBOW,
      minVisibility,
    ),
    leftHip: safeJointAngle(
      landmarks,
      POSE_INDEX.LEFT_SHOULDER,
      POSE_INDEX.LEFT_HIP,
      POSE_INDEX.LEFT_KNEE,
      minVisibility,
    ),
    rightHip: safeJointAngle(
      landmarks,
      POSE_INDEX.RIGHT_SHOULDER,
      POSE_INDEX.RIGHT_HIP,
      POSE_INDEX.RIGHT_KNEE,
      minVisibility,
    ),
    leftKnee: safeJointAngle(
      landmarks,
      POSE_INDEX.LEFT_HIP,
      POSE_INDEX.LEFT_KNEE,
      POSE_INDEX.LEFT_ANKLE,
      minVisibility,
    ),
    rightKnee: safeJointAngle(
      landmarks,
      POSE_INDEX.RIGHT_HIP,
      POSE_INDEX.RIGHT_KNEE,
      POSE_INDEX.RIGHT_ANKLE,
      minVisibility,
    ),
  }

  const lShoulder = landmarks[POSE_INDEX.LEFT_SHOULDER]
  const rShoulder = landmarks[POSE_INDEX.RIGHT_SHOULDER]
  const shouldersValid =
    isValidLandmark(lShoulder, minVisibility) &&
    isValidLandmark(rShoulder, minVisibility)

  const shoulderTiltDegrees = shouldersValid
    ? computeSegmentTiltFromHorizontal(lShoulder, rShoulder)
    : null

  const lHip = landmarks[POSE_INDEX.LEFT_HIP]
  const rHip = landmarks[POSE_INDEX.RIGHT_HIP]
  const hipsValid =
    isValidLandmark(lHip, minVisibility) && isValidLandmark(rHip, minVisibility)

  const hipTiltDegrees = hipsValid
    ? computeSegmentTiltFromHorizontal(lHip, rHip)
    : null

  let torsoInclinationDegrees = null
  if (shouldersValid && hipsValid) {
    const midShoulder = midpoint(lShoulder, rShoulder)
    const midHip = midpoint(lHip, rHip)
    const dx = midShoulder.x - midHip.x
    const dy = midHip.y - midShoulder.y
    if (Math.hypot(dx, dy) > 1e-6) {
      torsoInclinationDegrees = roundToOne(
        Math.abs((Math.atan2(dx, dy) * 180) / Math.PI),
      )
    }
  }

  const symmetryPairs = [
    [angles.leftElbow, angles.rightElbow],
    [angles.leftShoulder, angles.rightShoulder],
    [angles.leftHip, angles.rightHip],
    [angles.leftKnee, angles.rightKnee],
  ].filter(([left, right]) => left !== null && right !== null)

  let symmetryScore = null
  if (symmetryPairs.length > 0) {
    const total = symmetryPairs.reduce((acc, [left, right]) => {
      return acc + Math.max(0, 1 - Math.abs(left - right) / 180)
    }, 0)
    symmetryScore = Math.round((total / symmetryPairs.length) * 100)
  }

  const boundingBox = {
    minX: Math.max(0, Math.min(1, minX)),
    maxX: Math.max(0, Math.min(1, maxX)),
    minY: Math.max(0, Math.min(1, minY)),
    maxY: Math.max(0, Math.min(1, maxY)),
    width: Math.max(0, Math.min(1, maxX) - Math.max(0, minX)),
    height: Math.max(0, Math.min(1, maxY) - Math.max(0, minY)),
  }

  const center = {
    x: roundToOne(((boundingBox.minX + boundingBox.maxX) / 2) * 100) / 100,
    y: roundToOne(((boundingBox.minY + boundingBox.maxY) / 2) * 100) / 100,
  }

  const nose = landmarks[POSE_INDEX.NOSE]
  const hasHead =
    isValidLandmark(nose, minVisibility) ||
    isValidLandmark(landmarks[POSE_INDEX.LEFT_EAR], minVisibility) ||
    isValidLandmark(landmarks[POSE_INDEX.RIGHT_EAR], minVisibility)

  const hasShoulders =
    isValidLandmark(lShoulder, minVisibility) ||
    isValidLandmark(rShoulder, minVisibility)

  const hasHips =
    isValidLandmark(lHip, minVisibility) || isValidLandmark(rHip, minVisibility)

  const leftFootCandidates = [
    landmarks[POSE_INDEX.LEFT_ANKLE],
    landmarks[POSE_INDEX.LEFT_HEEL],
    landmarks[POSE_INDEX.LEFT_FOOT_INDEX],
  ]
  const rightFootCandidates = [
    landmarks[POSE_INDEX.RIGHT_ANKLE],
    landmarks[POSE_INDEX.RIGHT_HEEL],
    landmarks[POSE_INDEX.RIGHT_FOOT_INDEX],
  ]

  const hasLeftFoot = leftFootCandidates.some(
    (lm) => isValidLandmark(lm, minVisibility) && isInFrameBounds(lm, 0.02),
  )
  const hasRightFoot = rightFootCandidates.some(
    (lm) => isValidLandmark(lm, minVisibility) && isInFrameBounds(lm, 0.02),
  )

  const upperLandmarks = [nose, lShoulder, rShoulder].filter((lm) =>
    isValidLandmark(lm, minVisibility),
  )
  const upperBodyClipped =
    !hasHead ||
    !hasShoulders ||
    upperLandmarks.some((lm) => lm.y < 0.02 || lm.y > 0.98 || lm.x < 0.02 || lm.x > 0.98)

  const feetOutsideFrame = !hasLeftFoot && !hasRightFoot
  const fullBodyVisible =
    hasHead &&
    hasShoulders &&
    hasHips &&
    hasLeftFoot &&
    hasRightFoot &&
    !upperBodyClipped &&
    boundingBox.maxY <= 0.98

  return {
    visibleCount,
    totalLandmarks: TOTAL_POSE_LANDMARKS,
    avgVisibility,
    angles,
    alignment: {
      shoulderTiltDegrees,
      hipTiltDegrees,
      torsoInclinationDegrees,
    },
    symmetryScore,
    boundingBox,
    center,
    framing: {
      fullBodyVisible,
      upperBodyClipped,
      feetOutsideFrame,
      hasHead,
      hasShoulders,
      hasHips,
      hasBothFeet: hasLeftFoot && hasRightFoot,
    },
  }
}
