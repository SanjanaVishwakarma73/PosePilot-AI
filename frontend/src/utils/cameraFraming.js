
const clamp = (value, min, max) =>
  Math.min(max, Math.max(min, value))

export function analyzeCameraFraming(
  landmarks,
  {
    mirrored = true,
    framing = 'full-body',
    minVisibility = 0.6,
  } = {},
) {
  const unavailable = (message) => ({
    score: null,
    status: 'waiting',
    feedback: [message],
  })

  if (!landmarks || landmarks.length < 33) {
    return unavailable('Stand in front of the camera.')
  }

  const visible = (index) => {
    const p = landmarks[index]

    return (
      p &&
      Number.isFinite(p.x) &&
      Number.isFinite(p.y) &&
      (p.visibility ?? 1) >= minVisibility &&
      p.x >= 0 && p.x <= 1 &&
      p.y >= 0 && p.y <= 1
    )
  }

  const upperBody = /portrait|headshot|upper|close|waist/i.test(
    framing,
  )

  const required = upperBody
    ? [0, 11, 12]
    : [0, 11, 12, 23, 24, 27, 28]

  if (!required.every(visible)) {
    return unavailable(
      upperBody
        ? 'Keep your face and shoulders visible.'
        : 'Move farther back to include your full body.',
    )
  }

  const feedback = []
  let score = 100

  const nose = landmarks[0]
  const leftShoulder = landmarks[11]
  const rightShoulder = landmarks[12]

  const rawCenterX =
    (leftShoulder.x + rightShoulder.x) / 2

  const centerX = mirrored
    ? 1 - rawCenterX
    : rawCenterX

  const headIndices = [0, 2, 5, 7, 8].filter(visible)

  // Facial landmarks approximate head position,
  // not the actual top of the head.
  const headroom = Math.min(
    ...headIndices.map((i) => landmarks[i].y),
  )

  const shoulderWidth = Math.abs(
    leftShoulder.x - rightShoulder.x,
  )

  const bottom = upperBody
    ? Math.max(leftShoulder.y, rightShoulder.y)
    : Math.max(landmarks[27].y, landmarks[28].y)

  const bodyHeight = bottom - headroom

  // Horizontal composition
  if (centerX < 0.38) {
    feedback.push('Shift toward the right side of the preview.')
    score -= 15
  } else if (centerX > 0.62) {
    feedback.push('Shift toward the left side of the preview.')
    score -= 15
  }

  // Subject distance approximation
  if (upperBody) {
    if (shoulderWidth > 0.7) {
      feedback.push('Move slightly farther from the camera.')
      score -= 20
    } else if (shoulderWidth < 0.2) {
      feedback.push('Move slightly closer to the camera.')
      score -= 20
    }
  } else {
    if (bodyHeight > 0.88) {
      feedback.push('Move farther back for better framing.')
      score -= 20
    } else if (bodyHeight < 0.48) {
      feedback.push('Move closer to fill more of the frame.')
      score -= 20
    }

    if (bottom > 0.96) {
      feedback.push('Leave more space below your feet.')
      score -= 10
    }
  }

  // Approximate headroom
  if (headroom < 0.08) {
    feedback.push('Tilt the camera upward slightly.')
    score -= 15
  } else if (headroom > 0.28) {
    feedback.push('Reduce the empty space above your head.')
    score -= 10
  }

  // Rule of thirds composition metric
  const thirdsDistance = Math.min(
    Math.abs(centerX - 1 / 3),
    Math.abs(centerX - 2 / 3),
  )

  const compositionScore = Math.round(
    clamp(100 - thirdsDistance * 300, 0, 100),
  )

  score = Math.round(clamp(score, 0, 100))

  if (feedback.length === 0) {
    feedback.push('Great framing! You are ready to capture.')
  }

  return {
    score,
    status: score >= 85 ? 'excellent' : 'adjust',
    feedback,
    metrics: {
      centerX,
      headroom,
      bodyHeight,
      shoulderWidth,
      compositionScore,
      faceY: nose.y,
    },
  }
}
