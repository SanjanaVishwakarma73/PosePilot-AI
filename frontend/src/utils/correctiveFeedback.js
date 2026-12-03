import { POSE_INDEX } from './poseGeometry.js'

const JOINT_LABELS = {
  leftElbow: 'left elbow',
  rightElbow: 'right elbow',
  leftShoulder: 'left arm',
  rightShoulder: 'right arm',
  leftHip: 'left hip angle',
  rightHip: 'right hip angle',
  leftKnee: 'left knee',
  rightKnee: 'right knee',
}

function buildJointInstruction(jointKey, comparison) {
  const { diff, absDiff, tolerance } = comparison
  const sideLabel = JOINT_LABELS[jointKey] || jointKey
  const slightly = absDiff < tolerance + 18 ? 'slightly' : ''

  if (jointKey === 'leftElbow' || jointKey === 'rightElbow') {
    if (diff > 0) {
      return `Bend your ${sideLabel} ${slightly}`.trim() + '.'
    }
    return `Straighten your ${sideLabel} ${slightly}`.trim() + '.'
  }

  if (jointKey === 'leftShoulder' || jointKey === 'rightShoulder') {
    if (diff < 0) {
      return `Raise your ${sideLabel} ${slightly}`.trim() + '.'
    }
    return `Lower your ${sideLabel} ${slightly}`.trim() + '.'
  }

  if (jointKey === 'leftKnee' || jointKey === 'rightKnee') {
    if (diff > 0) {
      return `Bend your ${sideLabel} ${slightly}`.trim() + '.'
    }
    return `Extend your ${sideLabel} ${slightly}`.trim() + '.'
  }

  return `Adjust your ${sideLabel} ${slightly}`.trim() + '.'
}

function buildDirectionalCue(jointKey, comparison, mirrored) {
  const landmarkByJoint = {
    leftElbow: POSE_INDEX.LEFT_ELBOW,
    rightElbow: POSE_INDEX.RIGHT_ELBOW,
    leftShoulder: POSE_INDEX.LEFT_SHOULDER,
    rightShoulder: POSE_INDEX.RIGHT_SHOULDER,
    leftKnee: POSE_INDEX.LEFT_KNEE,
    rightKnee: POSE_INDEX.RIGHT_KNEE,
  }
  const landmarkIndex = landmarkByJoint[jointKey]
  if (landmarkIndex === undefined) return null

  let dx = 0
  let dy = 0

  if (jointKey.includes('Shoulder')) {
    // Raise arm -> upward (-y); lower arm -> downward (+y).
    dy = comparison.diff < 0 ? -1 : 1
  } else if (jointKey.includes('Elbow')) {
    const isLeft = jointKey.startsWith('left')
    const inwardDir = isLeft ? -1 : 1
    dx = (comparison.diff > 0 ? inwardDir : -inwardDir) * (mirrored ? -1 : 1)
    dy = comparison.diff > 0 ? -0.5 : 0.5
  } else if (jointKey.includes('Knee')) {
    dy = comparison.diff > 0 ? 0.8 : -0.8
  }

  return {
    landmarkIndex,
    dx,
    dy,
  }
}

export function generateCorrectiveFeedback(
  features,
  comparison,
  scoreResult,
  referenceSpec,
  { mirrored = true, maxInstructions = 3 } = {},
) {
  if (!features || features.visibility?.visibleCount < 5) {
    return {
      instructions: [
        {
          id: 'no-person',
          priority: 100,
          tone: 'neutral',
          message: 'No person detected. Step into the camera frame.',
        },
      ],
      directionalCues: [],
    }
  }

  const candidates = []
  const directionalCues = []
  const { boundingBox, center, visibility } = features
  const framing = visibility.framing

  // Insufficient visibility for selected pose
  if (
    referenceSpec &&
    comparison?.status === 'insufficient_visibility' &&
    comparison.missingRegions?.length
  ) {
    if (comparison.missingRegions.includes('feet')) {
      candidates.push({
        id: 'include-feet',
        priority: 95,
        tone: 'warning',
        message: 'Move farther back to include your feet.',
      })
    } else {
      candidates.push({
        id: 'missing-regions',
        priority: 95,
        tone: 'warning',
        message: `Adjust framing so your ${comparison.missingRegions.join(' and ')} are visible.`,
      })
    }
  }

  // Framing & centering cues
  if (framing.upperBodyClipped) {
    candidates.push({
      id: 'upper-clipped',
      priority: 90,
      tone: 'warning',
      message: 'Step slightly back so your head and shoulders fit cleanly.',
    })
  } else if (
    referenceSpec?.requiredVisibility === 'full_body' &&
    framing.feetOutsideFrame
  ) {
    candidates.push({
      id: 'feet-outside',
      priority: 88,
      tone: 'warning',
      message: 'Move farther back to include your feet.',
    })
  }

  const displayCenterX = mirrored ? 1 - center.x : center.x
  if (displayCenterX < 0.34 || displayCenterX > 0.66) {
    candidates.push({
      id: 'center-frame',
      priority: 82,
      tone: 'info',
      message: 'Move slightly toward the center.',
    })
  } else if (boundingBox.height < 0.24) {
    candidates.push({
      id: 'step-closer',
      priority: 72,
      tone: 'info',
      message: 'Step slightly closer for clearer landmark tracking.',
    })
  }

  // Reference-pose joint corrections
  if (comparison?.status === 'ready' && comparison.jointComparisons) {
    const outOfTolerance = Object.entries(comparison.jointComparisons)
      .filter(([, item]) => item.status === 'needs_adjustment')
      .map(([jointKey, item]) => {
        const weight = item.weight || 1
        const severity = ((item.absDiff - item.tolerance) / item.tolerance) * weight
        return { jointKey, item, severity }
      })
      .sort((a, b) => b.severity - a.severity)

    for (const { jointKey, item, severity } of outOfTolerance.slice(0, 2)) {
      candidates.push({
        id: `joint-${jointKey}`,
        priority: Math.round(70 + Math.min(20, severity * 12)),
        tone: 'warning',
        message: buildJointInstruction(jointKey, item),
      })

      const cue = buildDirectionalCue(jointKey, item, mirrored)
      if (cue) directionalCues.push(cue)
    }
  }

  // Shoulder alignment against reference target (respecting intentional asymmetry)
  if (
    referenceSpec &&
    features.alignment?.shoulderTiltDegrees !== null &&
    referenceSpec.targetAlignment
  ) {
    const targetTilt = referenceSpec.targetAlignment.shoulderTiltDegrees ?? 4
    const tol = referenceSpec.tolerances?.shoulderTilt ?? 10
    if (Math.abs(features.alignment.shoulderTiltDegrees - targetTilt) > tol) {
      candidates.push({
        id: 'shoulder-angle',
        priority: 64,
        tone: 'info',
        message: 'Adjust your shoulder angle toward the reference.',
      })
    }
  }

  // Stability check
  if ((features.stability?.score ?? 100) < 55) {
    candidates.push({
      id: 'hold-steady',
      priority: 68,
      tone: 'info',
      message: 'Hold your pose steady.',
    })
  }

  // Positive match message if no warnings remain
  if (
    referenceSpec &&
    scoreResult?.status === 'ready' &&
    scoreResult.overallScore >= 82 &&
    candidates.every((c) => c.tone !== 'warning')
  ) {
    candidates.unshift({
      id: 'pose-matched',
      priority: 99,
      tone: 'positive',
      message: 'Your pose closely matches the reference.',
    })
  } else if (!referenceSpec && candidates.length === 0) {
    candidates.push({
      id: 'framing-ready',
      priority: 60,
      tone: 'positive',
      message:
        'You are centered in the frame. Select a reference pose for match scoring.',
    })
  }

  const sorted = candidates
    .sort((a, b) => b.priority - a.priority)
    .slice(0, maxInstructions)

  return {
    instructions: sorted,
    directionalCues,
  }
}

export function createCorrectiveFeedbackDebouncer({ minHoldMs = 550 } = {}) {
  let active = {
    instructions: [
      {
        id: 'standby',
        priority: 0,
        tone: 'neutral',
        message: 'Start the camera for real-time pose analysis.',
      },
    ],
    directionalCues: [],
  }
  let pendingSig = null
  let pendingSince = 0

  const update = (nextResult, nowMs) => {
    const sig = nextResult.instructions.map((i) => i.id).join('|')
    const currSig = active.instructions.map((i) => i.id).join('|')

    if (sig === currSig) {
      pendingSig = null
      pendingSince = 0
      active = nextResult
      return active
    }

    if (pendingSig !== sig) {
      pendingSig = sig
      pendingSince = nowMs
      return active
    }

    if (nowMs - pendingSince >= minHoldMs) {
      active = nextResult
      pendingSig = null
      pendingSince = 0
    }

    return active
  }

  const reset = () => {
    active = {
      instructions: [
        {
          id: 'standby',
          priority: 0,
          tone: 'neutral',
          message: 'Start the camera for real-time pose analysis.',
        },
      ],
      directionalCues: [],
    }
    pendingSig = null
    pendingSince = 0
  }

  return { update, reset }
}
