import { POSE_INDEX } from './poseGeometry.js'

export const DEFAULT_SCORING_WEIGHTS = {
  jointAngle: 0.4,
  bodyAlignment: 0.3,
  framing: 0.2,
  stability: 0.1,
}

export const SCORE_DISCLAIMER =
  'Reference pose match score (0–100): experimental photography guidance only, not a beauty, health, or fitness assessment.'

export function normalizeScoringWeights(customWeights = {}) {
  const raw = {
    jointAngle:
      typeof customWeights.jointAngle === 'number' && customWeights.jointAngle >= 0
        ? customWeights.jointAngle
        : DEFAULT_SCORING_WEIGHTS.jointAngle,
    bodyAlignment:
      typeof customWeights.bodyAlignment === 'number' &&
      customWeights.bodyAlignment >= 0
        ? customWeights.bodyAlignment
        : DEFAULT_SCORING_WEIGHTS.bodyAlignment,
    framing:
      typeof customWeights.framing === 'number' && customWeights.framing >= 0
        ? customWeights.framing
        : DEFAULT_SCORING_WEIGHTS.framing,
    stability:
      typeof customWeights.stability === 'number' &&
      customWeights.stability >= 0
        ? customWeights.stability
        : DEFAULT_SCORING_WEIGHTS.stability,
  }

  const sum =
    raw.jointAngle + raw.bodyAlignment + raw.framing + raw.stability
  if (sum <= 0) {
    return { ...DEFAULT_SCORING_WEIGHTS }
  }

  return {
    jointAngle: raw.jointAngle / sum,
    bodyAlignment: raw.bodyAlignment / sum,
    framing: raw.framing / sum,
    stability: raw.stability / sum,
  }
}

export function getScoreLabel(score) {
  if (score === null || score === undefined || Number.isNaN(score)) {
    return 'Not Analyzed'
  }
  if (score >= 90) return 'Excellent match'
  if (score >= 75) return 'Good match'
  if (score >= 50) return 'Moderate match'
  return 'Needs adjustment'
}

function computeToleranceScore(actual, target, tolerance) {
  if (
    actual === null ||
    actual === undefined ||
    target === null ||
    target === undefined
  ) {
    return null
  }
  const absDiff = Math.abs(actual - target)
  const safeTol = Math.max(1e-3, tolerance)
  const excess = Math.max(0, absDiff - safeTol * 0.35)
  const ratio = excess / safeTol
  return Math.round(100 * Math.exp(-0.6 * ratio * ratio) * 10) / 10
}

function computeBodyAlignmentScore(features, referenceSpec) {
  const alignment = features?.alignment || {}
  const target = referenceSpec?.targetAlignment || {}
  const tolerances = referenceSpec?.tolerances || {}

  const metrics = [
    computeToleranceScore(
      alignment.shoulderTiltDegrees,
      target.shoulderTiltDegrees ?? 4,
      tolerances.shoulderTilt ?? 10,
    ),
    computeToleranceScore(
      alignment.hipTiltDegrees,
      target.hipTiltDegrees ?? 4,
      tolerances.hipTilt ?? 10,
    ),
    computeToleranceScore(
      alignment.torsoInclinationDegrees,
      target.torsoInclinationDegrees ?? 5,
      tolerances.torsoInclination ?? 12,
    ),
  ].filter((v) => v !== null)

  // Compare vertical lower-body extension (standing vs seated/bent stance) when ankles are visible.
  const userNorm = features?.normalized?.landmarks
  const refNorm = referenceSpec?.targetNormalizedLandmarks
  if (userNorm && refNorm) {
    const uAnkles = [
      userNorm[POSE_INDEX.LEFT_ANKLE],
      userNorm[POSE_INDEX.RIGHT_ANKLE],
    ].filter((lm) => lm?.valid)
    const rAnkles = [
      refNorm[POSE_INDEX.LEFT_ANKLE],
      refNorm[POSE_INDEX.RIGHT_ANKLE],
    ].filter((lm) => lm?.valid)
    if (uAnkles.length > 0 && rAnkles.length > 0) {
      const uMaxY = Math.max(...uAnkles.map((a) => a.y))
      const rMaxY = Math.max(...rAnkles.map((a) => a.y))
      const legSpanScore = computeToleranceScore(uMaxY, rMaxY, 0.2)
      if (legSpanScore !== null) {
        // Weight lower-body stance extension meaningfully when comparing full-body posture.
        metrics.push(legSpanScore, legSpanScore)
      }
    }
  }

  if (metrics.length === 0) {
    return 70
  }

  return Math.round(
    metrics.reduce((sum, val) => sum + val, 0) / metrics.length,
  )
}

export function computeFramingScore(
  features,
  { requiredVisibility = 'upper_body', mirrored = true } = {},
) {
  const framing = features?.visibility?.framing
  const bbox = features?.boundingBox
  const center = features?.center
  if (!framing || !bbox || !center) {
    return 0
  }

  let score = 100

  // Centering check
  const displayCenterX = mirrored ? 1 - center.x : center.x
  const centerOffset = Math.abs(displayCenterX - 0.5)
  if (centerOffset > 0.14) {
    score -= Math.min(30, Math.round((centerOffset - 0.14) * 120))
  }

  // Required visibility penalties
  if (framing.upperBodyClipped) {
    score -= 28
  }
  if (requiredVisibility === 'full_body' && framing.feetOutsideFrame) {
    score -= 35
  } else if (requiredVisibility === 'full_body' && !framing.hasBothFeet) {
    score -= 15
  }

  if (requiredVisibility === 'three_quarter' && !framing.hasHips) {
    score -= 22
  }

  // Distance / framing proportion check
  if (bbox.height > 0.92 && requiredVisibility === 'full_body') {
    score -= 15
  } else if (bbox.height < 0.24) {
    score -= 18
  }

  return Math.max(0, Math.min(100, Math.round(score)))
}

export function computePoseScore(
  features,
  comparison,
  referenceSpec,
  { weights = DEFAULT_SCORING_WEIGHTS, mirrored = true } = {},
) {
  if (!features) {
    return {
      status: 'unavailable',
      reason: 'no_person',
      overallScore: null,
      label: 'Not Analyzed',
      components: null,
      disclaimer: SCORE_DISCLAIMER,
    }
  }

  const stabilityScore = Math.max(
    0,
    Math.min(100, Math.round(features.stability?.score ?? 80)),
  )

  if (!referenceSpec) {
    const framingScore = computeFramingScore(features, {
      requiredVisibility: 'upper_body',
      mirrored,
    })
    return {
      status: 'no_reference',
      reason: 'no_reference_selected',
      overallScore: null,
      label: 'No Reference Selected',
      components: {
        jointAngle: null,
        bodyAlignment: null,
        framing: framingScore,
        stability: stabilityScore,
      },
      disclaimer: SCORE_DISCLAIMER,
    }
  }

  if (!comparison || comparison.status === 'insufficient_visibility') {
    return {
      status: 'insufficient_visibility',
      reason: 'missing_landmarks',
      missingRegions: comparison?.missingRegions || ['body'],
      overallScore: null,
      label: 'Insufficient Visibility',
      components: null,
      disclaimer: SCORE_DISCLAIMER,
    }
  }

  const normalizedWeights = normalizeScoringWeights(weights)
  const jointAngleScore = Math.max(
    0,
    Math.min(100, Math.round(comparison.combinedJointScore ?? 0)),
  )
  const bodyAlignmentScore = computeBodyAlignmentScore(features, referenceSpec)
  const framingScore = computeFramingScore(features, {
    requiredVisibility: referenceSpec.requiredVisibility,
    mirrored,
  })

  const rawOverall =
    jointAngleScore * normalizedWeights.jointAngle +
    bodyAlignmentScore * normalizedWeights.bodyAlignment +
    framingScore * normalizedWeights.framing +
    stabilityScore * normalizedWeights.stability

  const overallScore = Math.max(0, Math.min(100, Math.round(rawOverall)))

  return {
    status: 'ready',
    overallScore,
    label: getScoreLabel(overallScore),
    weights: normalizedWeights,
    components: {
      jointAngle: jointAngleScore,
      bodyAlignment: bodyAlignmentScore,
      framing: framingScore,
      stability: stabilityScore,
    },
    similarityBreakdown: {
      angleSimilarity: comparison.angleSimilarity,
      cosineSimilarity: comparison.cosineSimilarity,
      euclideanScore: comparison.euclideanScore,
      mirroredMatch: comparison.mirroredMatch,
    },
    disclaimer: SCORE_DISCLAIMER,
  }
}

export function createScoreSmoother({ alpha = 0.35 } = {}) {
  let prev = null

  const smooth = (scoreResult) => {
    if (!scoreResult || scoreResult.status !== 'ready') {
      prev = null
      return scoreResult
    }

    if (!prev) {
      prev = {
        overallScore: scoreResult.overallScore,
        components: { ...scoreResult.components },
      }
      return scoreResult
    }

    const blend = (currVal, prevVal) =>
      Math.round(alpha * currVal + (1 - alpha) * prevVal)

    const smoothedOverall = blend(scoreResult.overallScore, prev.overallScore)
    const smoothedComponents = {
      jointAngle: blend(
        scoreResult.components.jointAngle,
        prev.components.jointAngle,
      ),
      bodyAlignment: blend(
        scoreResult.components.bodyAlignment,
        prev.components.bodyAlignment,
      ),
      framing: blend(scoreResult.components.framing, prev.components.framing),
      stability: blend(
        scoreResult.components.stability,
        prev.components.stability,
      ),
    }

    prev = {
      overallScore: smoothedOverall,
      components: smoothedComponents,
    }

    return {
      ...scoreResult,
      overallScore: smoothedOverall,
      label: getScoreLabel(smoothedOverall),
      components: smoothedComponents,
    }
  }

  const reset = () => {
    prev = null
  }

  return { smooth, reset }
}
