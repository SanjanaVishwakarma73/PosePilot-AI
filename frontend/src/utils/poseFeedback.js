export function generatePoseFeedback(geometry, { mirrored = true } = {}) {
  if (!geometry || geometry.visibleCount < 5) {
    return [
      {
        id: 'no-person',
        tone: 'neutral',
        message: 'No person detected. Step into the camera frame.',
      },
    ]
  }

  const items = []
  const { boundingBox, center, alignment, framing } = geometry

  // Framing & distance checks
  if (framing.upperBodyClipped) {
    items.push({
      id: 'upper-clipped',
      tone: 'warning',
      message: 'Your upper body is partially outside the frame.',
    })
  }

  if (framing.feetOutsideFrame) {
    items.push({
      id: 'feet-outside',
      tone: 'warning',
      message: 'Your feet are outside the frame.',
    })
  } else if (!framing.hasBothFeet) {
    items.push({
      id: 'one-foot-outside',
      tone: 'info',
      message: 'One foot is near or outside the frame edge.',
    })
  }

  if (boundingBox.height > 0.88 && !framing.fullBodyVisible) {
    items.push({
      id: 'too-close',
      tone: 'warning',
      message: 'Move slightly farther from the camera to fit your full body.',
    })
  } else if (boundingBox.height < 0.25) {
    items.push({
      id: 'too-far',
      tone: 'info',
      message: 'Step slightly closer so your posture details remain clear.',
    })
  }

  // Horizontal centering (accounting for display mirror direction).
  const displayCenterX = mirrored ? 1 - center.x : center.x
  if (displayCenterX < 0.34 || displayCenterX > 0.66) {
    items.push({
      id: 'off-center',
      tone: 'info',
      message: 'Move toward the center of the frame.',
    })
  } else {
    items.push({
      id: 'centered',
      tone: 'positive',
      message: 'You are centered in the frame.',
    })
  }

  if (framing.fullBodyVisible) {
    items.push({
      id: 'full-body',
      tone: 'positive',
      message: 'Full body is visible.',
    })
  }

  // Descriptive observation only—asymmetrical photography poses remain valid.
  if (
    alignment.shoulderTiltDegrees !== null &&
    alignment.shoulderTiltDegrees > 10
  ) {
    items.push({
      id: 'shoulder-tilt',
      tone: 'info',
      message: `Your shoulders appear tilted (${alignment.shoulderTiltDegrees}° from horizontal).`,
    })
  }

  return items
}

export function createFeedbackStabilizer({ minHoldMs = 500 } = {}) {
  let stableFeedback = [
    {
      id: 'standby',
      tone: 'neutral',
      message: 'Waiting for live camera detection.',
    },
  ]
  let pendingSignature = null
  let pendingSince = 0

  const update = (nextFeedback, nowMs) => {
    const signature = nextFeedback.map((item) => item.id).join('|')
    const currentSignature = stableFeedback.map((item) => item.id).join('|')

    if (signature === currentSignature) {
      pendingSignature = null
      pendingSince = 0
      // Refresh dynamic values (like degrees) smoothly when ids match.
      stableFeedback = nextFeedback
      return stableFeedback
    }

    if (pendingSignature !== signature) {
      pendingSignature = signature
      pendingSince = nowMs
      return stableFeedback
    }

    if (nowMs - pendingSince >= minHoldMs) {
      stableFeedback = nextFeedback
      pendingSignature = null
      pendingSince = 0
    }

    return stableFeedback
  }

  const reset = () => {
    stableFeedback = [
      {
        id: 'standby',
        tone: 'neutral',
        message: 'Waiting for live camera detection.',
      },
    ]
    pendingSignature = null
    pendingSince = 0
  }

  return { update, reset }
}
