export const DEFAULT_RECOMMENDATION_WEIGHTS = {
  currentPose: 0.35,
  style: 0.25,
  framing: 0.2,
  difficulty: 0.1,
  history: 0.1,
}

/**
 * Normalizes weights across only the components whose scores are non-null
 * so missing camera landmarks or empty history cleanly redistribute weights.
 */
export function normalizeActiveWeights(
  componentScores,
  baseWeights = DEFAULT_RECOMMENDATION_WEIGHTS,
) {
  const activeEntries = []
  let activeSum = 0

  for (const [key, baseWeight] of Object.entries(baseWeights)) {
    const val = componentScores?.[key]
    if (
      typeof val === 'number' &&
      Number.isFinite(val) &&
      typeof baseWeight === 'number' &&
      baseWeight > 0
    ) {
      activeEntries.push([key, baseWeight])
      activeSum += baseWeight
    }
  }

  if (activeSum <= 0) {
    return {}
  }

  const normalized = {}
  for (const [key, w] of activeEntries) {
    normalized[key] = w / activeSum
  }
  return normalized
}

function buildRecommendationReasons(candidate, cameraContext, preferences) {
  const { pose, componentScores, historyReasonTag } = candidate
  const reasons = []

  if (
    typeof componentScores.style === 'number' &&
    componentScores.style >= 75 &&
    preferences?.photographyStyle &&
    preferences.photographyStyle !== 'any'
  ) {
    reasons.push(`Matches your preferred ${preferences.photographyStyle} style`)
  }

  if (
    typeof componentScores.currentPose === 'number' &&
    componentScores.currentPose >= 75
  ) {
    reasons.push('Aligns well with your current body posture')
  }

  if (cameraContext?.hasPerson) {
    if (
      cameraContext.inferredPoseType === 'standing' &&
      pose.poseType === 'standing'
    ) {
      reasons.push('Compatible with your current standing position')
    } else if (
      cameraContext.inferredPoseType === 'sitting' &&
      pose.poseType === 'sitting'
    ) {
      reasons.push('Compatible with your current seated position')
    } else if (
      cameraContext.upperBodyVisible &&
      !cameraContext.fullBodyVisible &&
      pose.framingType !== 'full-body'
    ) {
      reasons.push('Suitable for upper-body framing')
    }
  } else if (
    typeof componentScores.framing === 'number' &&
    componentScores.framing >= 85
  ) {
    reasons.push(`Suitable for ${pose.framing.toLowerCase()} framing`)
  }

  if (
    typeof componentScores.history === 'number' &&
    componentScores.history >= 65 &&
    historyReasonTag === 'saved_similarity'
  ) {
    reasons.push('Similar to your previously saved poses')
  }

  if (pose.difficulty === 'Beginner') {
    reasons.push('Beginner-friendly pose')
  } else if (
    typeof componentScores.difficulty === 'number' &&
    componentScores.difficulty >= 90
  ) {
    reasons.push(`Matches your ${pose.difficulty.toLowerCase()} level`)
  }

  if (reasons.length === 0) {
    reasons.push(`Curated ${pose.category.toLowerCase()} ${pose.framing.toLowerCase()} composition`)
  }

  return reasons.slice(0, 2)
}

export function rankPoseRecommendations(
  evaluatedCandidates,
  {
    weights = DEFAULT_RECOMMENDATION_WEIGHTS,
    cameraContext = null,
    preferences = null,
    topK = 5,
  } = {},
) {
  if (!Array.isArray(evaluatedCandidates) || evaluatedCandidates.length === 0) {
    return []
  }

  const scored = evaluatedCandidates.map((candidate) => {
    const { componentScores } = candidate
    const activeWeights = normalizeActiveWeights(componentScores, weights)
    const activeKeys = Object.keys(activeWeights)

    let recommendationScore = 70
    if (activeKeys.length > 0) {
      const weightedSum = activeKeys.reduce(
        (acc, key) => acc + componentScores[key] * activeWeights[key],
        0,
      )
      recommendationScore = Math.max(0, Math.min(100, Math.round(weightedSum)))
    }

    const reasons = buildRecommendationReasons(
      candidate,
      cameraContext,
      preferences,
    )

    return {
      pose: candidate.pose,
      refSpec: candidate.refSpec,
      recommendationScore,
      componentScores,
      activeWeights,
      reasons,
      primaryReason: reasons[0],
    }
  })

  scored.sort((a, b) => {
    if (b.recommendationScore !== a.recommendationScore) {
      return b.recommendationScore - a.recommendationScore
    }
    return a.pose.title.localeCompare(b.pose.title)
  })

  return scored.slice(0, Math.max(0, topK))
}
