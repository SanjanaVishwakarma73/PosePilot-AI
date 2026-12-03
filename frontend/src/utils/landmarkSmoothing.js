export function createLandmarkSmoother({ alpha = 0.45, minVisibility = 0.4 } = {}) {
  let previousLandmarks = null

  const smooth = (landmarks) => {
    if (!Array.isArray(landmarks) || landmarks.length === 0) {
      previousLandmarks = null
      return null
    }

    if (!previousLandmarks || previousLandmarks.length !== landmarks.length) {
      previousLandmarks = landmarks.map((lm) => ({ ...lm }))
      return previousLandmarks
    }

    const smoothed = landmarks.map((lm, index) => {
      const prev = previousLandmarks[index]
      if (
        !lm ||
        !Number.isFinite(lm.x) ||
        !Number.isFinite(lm.y) ||
        !prev ||
        !Number.isFinite(prev.x) ||
        !Number.isFinite(prev.y)
      ) {
        return lm ? { ...lm } : prev
      }

      const prevVisible =
        typeof prev.visibility !== 'number' || prev.visibility >= minVisibility
      const currVisible =
        typeof lm.visibility !== 'number' || lm.visibility >= minVisibility

      // Snap directly when a landmark reappears after being occluded.
      if (!prevVisible && currVisible) {
        return { ...lm }
      }

      const zVal = Number.isFinite(lm.z)
        ? Number.isFinite(prev.z)
          ? alpha * lm.z + (1 - alpha) * prev.z
          : lm.z
        : prev.z

      return {
        ...lm,
        x: alpha * lm.x + (1 - alpha) * prev.x,
        y: alpha * lm.y + (1 - alpha) * prev.y,
        z: zVal,
      }
    })

    previousLandmarks = smoothed
    return smoothed
  }

  const reset = () => {
    previousLandmarks = null
  }

  return { smooth, reset }
}
