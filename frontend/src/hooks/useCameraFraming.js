
import { useEffect, useState } from 'react'
import { analyzeCameraFraming } from '../utils/cameraFraming'

export function useCameraFraming({
  subscribeLandmarks,
  enabled = true,
  mirrored = true,
  framing = 'full-body',
}) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!enabled || !subscribeLandmarks) {
      return
    }

    let lastUpdate = 0

    const unsubscribe = subscribeLandmarks((landmarks) => {
      if (!landmarks) {
        setResult(null)
        return
      }

      const now = performance.now()

      if (now - lastUpdate < 250) return

      lastUpdate = now

      setResult(
        analyzeCameraFraming(landmarks, {
          mirrored,
          framing,
        }),
      )
    })

    return unsubscribe
  }, [subscribeLandmarks, enabled, mirrored, framing])

  return enabled ? result : null
}
