import { GestureRecognizer } from '@mediapipe/tasks-vision'
import { createTaskWithDelegateFallback } from './mediapipeWasm'

export const GESTURE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task'

export async function createPosePilotGestureRecognizer() {
  const { instance, delegate } = await createTaskWithDelegateFallback(
    (vision, delegateChoice) =>
      GestureRecognizer.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: GESTURE_MODEL_URL,
          delegate: delegateChoice,
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.55,
      }),
    'Failed to load MediaPipe Gesture Recognizer model. Check internet connectivity for first-time model download.',
  )

  return { recognizer: instance, delegate }
}

export function extractDetectedGesture(result) {
  const gesturesList = result?.gestures || []
  const handednessList = result?.handedness || result?.handednesses || []
  const handCount = gesturesList.length

  if (handCount === 0) {
    return null
  }

  let bestMatch = null
  let priorityCancel = null
  let priorityTrigger = null

  for (let i = 0; i < gesturesList.length; i += 1) {
    const topGesture = gesturesList[i]?.[0]
    if (!topGesture) continue

    const handedness = handednessList[i]?.[0]?.categoryName || 'Unknown'
    const candidate = {
      name: topGesture.categoryName || 'None',
      confidence: typeof topGesture.score === 'number' ? topGesture.score : 0,
      handedness,
      handCount,
    }

    if (
      candidate.name === 'Open_Palm' &&
      (!priorityCancel || candidate.confidence > priorityCancel.confidence)
    ) {
      priorityCancel = candidate
    } else if (
      candidate.name === 'Pointing_Up' &&
      (!priorityTrigger || candidate.confidence > priorityTrigger.confidence)
    ) {
      priorityTrigger = candidate
    }

    if (
      !bestMatch ||
      (candidate.name !== 'None' && bestMatch.name === 'None') ||
      (candidate.name !== 'None' && candidate.confidence > bestMatch.confidence)
    ) {
      bestMatch = candidate
    }
  }

  if (priorityCancel && priorityCancel.confidence >= 0.5) {
    return priorityCancel
  }
  if (priorityTrigger && priorityTrigger.confidence >= 0.5) {
    return priorityTrigger
  }
  return bestMatch
}
