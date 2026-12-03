import { PoseLandmarker } from '@mediapipe/tasks-vision'
import { createTaskWithDelegateFallback } from './mediapipeWasm'

export const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'

export const POSE_CONNECTIONS = PoseLandmarker.POSE_CONNECTIONS

export async function createPosePilotLandmarker() {
  const { instance, delegate } = await createTaskWithDelegateFallback(
    (vision, delegateChoice) =>
      PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: POSE_MODEL_URL,
          delegate: delegateChoice,
        },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
        outputSegmentationMasks: false,
      }),
    'Failed to load MediaPipe Pose Landmarker Lite model. Check internet connectivity for first-time model download.',
  )

  return { landmarker: instance, delegate }
}

export function extractPoseDetection(result) {
  const landmarks = result?.landmarks?.[0] || null
  const worldLandmarks = result?.worldLandmarks?.[0] || null

  if (!landmarks || landmarks.length === 0) {
    return {
      detected: false,
      landmarks: null,
      worldLandmarks: null,
    }
  }

  return {
    detected: true,
    landmarks,
    worldLandmarks,
  }
}
