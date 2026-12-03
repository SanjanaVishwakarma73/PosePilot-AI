import { isValidLandmark, POSE_INDEX, TOTAL_POSE_LANDMARKS } from './poseGeometry.js'

const MIRROR_SWAP_PAIRS = [
  [1, 4],
  [2, 5],
  [3, 6],
  [7, 8],
  [9, 10],
  [11, 12],
  [13, 14],
  [15, 16],
  [17, 18],
  [19, 20],
  [21, 22],
  [23, 24],
  [25, 26],
  [27, 28],
  [29, 30],
  [31, 32],
]

/**
 * Normalizes 33 MediaPipe pose landmarks using:
 * 1) Aspect-ratio correction (x' = x * aspectRatio, y' = y)
 * 2) Mid-hip body-relative origin translation
 * 3) Torso-length scale normalization (with shoulder-width fallback for upper-body crops)
 *
 * Preserves body inclination and asymmetry; does not claim full 3D viewpoint invariance
 * from monocular camera input.
 */
export function normalizePoseLandmarks(
  landmarks,
  { aspectRatio = 1, minVisibility = 0.5 } = {},
) {
  if (!Array.isArray(landmarks) || landmarks.length < TOTAL_POSE_LANDMARKS) {
    return null
  }

  const safeAspect =
    Number.isFinite(aspectRatio) && aspectRatio > 0.1 ? aspectRatio : 1

  const toAspectPoint = (lm) => ({
    x: lm.x * safeAspect,
    y: lm.y,
    z: Number.isFinite(lm.z) ? lm.z * safeAspect : 0,
    visibility: lm.visibility,
    presence: lm.presence,
  })

  const lHip = landmarks[POSE_INDEX.LEFT_HIP]
  const rHip = landmarks[POSE_INDEX.RIGHT_HIP]
  const lShoulder = landmarks[POSE_INDEX.LEFT_SHOULDER]
  const rShoulder = landmarks[POSE_INDEX.RIGHT_SHOULDER]

  const lHipValid = isValidLandmark(lHip, minVisibility)
  const rHipValid = isValidLandmark(rHip, minVisibility)
  const lShoulderValid = isValidLandmark(lShoulder, minVisibility)
  const rShoulderValid = isValidLandmark(rShoulder, minVisibility)

  let origin = null
  let originSource = 'none'

  if (lHipValid && rHipValid) {
    const aL = toAspectPoint(lHip)
    const aR = toAspectPoint(rHip)
    origin = { x: (aL.x + aR.x) / 2, y: (aL.y + aR.y) / 2, z: (aL.z + aR.z) / 2 }
    originSource = 'mid_hip'
  } else if (lHipValid || rHipValid) {
    const singleHip = toAspectPoint(lHipValid ? lHip : rHip)
    origin = { x: singleHip.x, y: singleHip.y, z: singleHip.z }
    originSource = 'single_hip'
  } else if (lShoulderValid && rShoulderValid) {
    const aLS = toAspectPoint(lShoulder)
    const aRS = toAspectPoint(rShoulder)
    origin = {
      x: (aLS.x + aRS.x) / 2,
      y: (aLS.y + aRS.y) / 2 + 0.25,
      z: (aLS.z + aRS.z) / 2,
    }
    originSource = 'shoulder_fallback'
  } else {
    return null
  }

  let scale = null
  let scaleSource = 'none'

  if (lShoulderValid && rShoulderValid && (lHipValid || rHipValid)) {
    const aLS = toAspectPoint(lShoulder)
    const aRS = toAspectPoint(rShoulder)
    const midShoulder = { x: (aLS.x + aRS.x) / 2, y: (aLS.y + aRS.y) / 2 }
    const dist = Math.hypot(midShoulder.x - origin.x, midShoulder.y - origin.y)
    if (dist > 0.02) {
      scale = dist
      scaleSource = 'torso_length'
    }
  }

  if (scale === null && lShoulderValid && rShoulderValid) {
    const aLS = toAspectPoint(lShoulder)
    const aRS = toAspectPoint(rShoulder)
    const shoulderWidth = Math.hypot(aLS.x - aRS.x, aLS.y - aRS.y)
    if (shoulderWidth > 0.02) {
      // Approximate torso-to-shoulder proportion for close-up crops lacking hips.
      scale = shoulderWidth * 1.45
      scaleSource = 'shoulder_width_fallback'
    }
  }

  if (scale === null && lHipValid && rHipValid) {
    const aL = toAspectPoint(lHip)
    const aR = toAspectPoint(rHip)
    const hipWidth = Math.hypot(aL.x - aR.x, aL.y - aR.y)
    if (hipWidth > 0.015) {
      scale = hipWidth * 2.0
      scaleSource = 'hip_width_fallback'
    }
  }

  if (!scale || scale < 1e-4) {
    return null
  }

  const normalized = landmarks.map((lm) => {
    if (!lm || !Number.isFinite(lm.x) || !Number.isFinite(lm.y)) {
      return null
    }
    const ap = toAspectPoint(lm)
    return {
      x: (ap.x - origin.x) / scale,
      y: (ap.y - origin.y) / scale,
      z: (ap.z - origin.z) / scale,
      visibility: lm.visibility,
      presence: lm.presence,
      valid: isValidLandmark(lm, minVisibility),
    }
  })

  return {
    landmarks: normalized,
    origin,
    originSource,
    scale,
    scaleSource,
    aspectRatio: safeAspect,
  }
}

/**
 * Mirrors normalized landmarks horizontally (x -> -x) and swaps anatomical Left/Right indices.
 */
export function mirrorNormalizedLandmarks(normalizedLandmarks) {
  if (!Array.isArray(normalizedLandmarks)) return null

  const mirrored = normalizedLandmarks.map((lm) =>
    lm ? { ...lm, x: -lm.x } : null,
  )

  for (const [leftIdx, rightIdx] of MIRROR_SWAP_PAIRS) {
    if (leftIdx < mirrored.length && rightIdx < mirrored.length) {
      const temp = mirrored[leftIdx]
      mirrored[leftIdx] = mirrored[rightIdx]
      mirrored[rightIdx] = temp
    }
  }

  return mirrored
}
