import { usePoseLibrary } from './usePoseLibrary'

export function useUserPreferences() {
  const {
    preferences,
    updatePreference,
    resetPreferences,
    interactionHistory,
    toggleLikePose,
    toggleDislikePose,
    recordPoseAttempt,
    clearRecommendationHistory,
    savedPoseIds,
    savedPoses,
  } = usePoseLibrary()

  return {
    preferences,
    updatePreference,
    resetPreferences,
    interactionHistory,
    toggleLikePose,
    toggleDislikePose,
    recordPoseAttempt,
    clearRecommendationHistory,
    savedPoseIds,
    savedPoses,
  }
}
