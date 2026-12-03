import { useMemo } from 'react'
import { REFERENCE_POSE_FEATURES } from '../data/referencePoseFeatures'
import { generatePoseRecommendations } from '../services/poseRecommendationEngine'
import { usePoseLibrary } from './usePoseLibrary'
import { useUserPreferences } from './useUserPreferences'

export function usePoseRecommendations({
  features = null,
  videoInfo = null,
  topK = 5,
} = {}) {
  const { poses } = usePoseLibrary()
  const { preferences, interactionHistory, savedPoseIds } = useUserPreferences()

  const result = useMemo(
    () =>
      generatePoseRecommendations({
        poses,
        referenceSpecs: REFERENCE_POSE_FEATURES,
        features,
        videoInfo,
        preferences,
        history: interactionHistory,
        savedPoseIds,
        topK,
      }),
    [features, interactionHistory, poses, preferences, savedPoseIds, topK, videoInfo],
  )

  return result
}
