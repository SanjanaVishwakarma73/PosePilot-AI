import { useCallback, useEffect, useState } from 'react'
import { POSES_DATA } from '../data/posesData'
import { PoseLibraryContext } from '../hooks/usePoseLibrary'

const SAVED_STORAGE_KEY = 'posepilot_saved_pose_ids'
const SELECTED_STORAGE_KEY = 'posepilot_selected_pose_id'
const PREFS_STORAGE_KEY = 'posepilot_user_preferences'
const HISTORY_STORAGE_KEY = 'posepilot_interaction_history'

export const DEFAULT_USER_PREFERENCES = {
  photographyStyle: 'any',
  poseType: 'any',
  framing: 'any',
  difficulty: 'any',
  orientation: 'any',
  respectCameraFraming: true,
}

export const DEFAULT_INTERACTION_HISTORY = {
  likedPoseIds: [],
  dislikedPoseIds: [],
  attemptedPoseIds: [],
  selectedCounts: {},
}

function readStoredJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (Array.isArray(fallback)) {
      return Array.isArray(parsed) ? parsed : fallback
    }
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ...fallback, ...parsed }
    }
    return fallback
  } catch {
    return fallback
  }
}

function readStoredString(key) {
  try {
    return window.localStorage.getItem(key) || ''
  } catch {
    return ''
  }
}

export function PoseLibraryProvider({ children }) {
  const [savedPoseIds, setSavedPoseIds] = useState(() =>
    readStoredJson(SAVED_STORAGE_KEY, []),
  )
  const [selectedPoseId, setSelectedPoseIdState] = useState(() =>
    readStoredString(SELECTED_STORAGE_KEY),
  )
  const [preferences, setPreferences] = useState(() =>
    readStoredJson(PREFS_STORAGE_KEY, DEFAULT_USER_PREFERENCES),
  )
  const [interactionHistory, setInteractionHistory] = useState(() =>
    readStoredJson(HISTORY_STORAGE_KEY, DEFAULT_INTERACTION_HISTORY),
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SAVED_STORAGE_KEY,
        JSON.stringify(savedPoseIds),
      )
    } catch {
      // Ignore storage write failures in restricted environments.
    }
  }, [savedPoseIds])

  useEffect(() => {
    try {
      if (selectedPoseId) {
        window.localStorage.setItem(SELECTED_STORAGE_KEY, selectedPoseId)
      } else {
        window.localStorage.removeItem(SELECTED_STORAGE_KEY)
      }
    } catch {
      // Ignore storage write failures in restricted environments.
    }
  }, [selectedPoseId])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify(preferences),
      )
    } catch {
      // Ignore storage write failures in restricted environments.
    }
  }, [preferences])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(interactionHistory),
      )
    } catch {
      // Ignore storage write failures in restricted environments.
    }
  }, [interactionHistory])

  const recordPoseAttempt = useCallback((poseId) => {
    if (!poseId) return
    setInteractionHistory((prev) => {
      const attempted = prev.attemptedPoseIds.includes(poseId)
        ? prev.attemptedPoseIds
        : [poseId, ...prev.attemptedPoseIds].slice(0, 30)
      return {
        ...prev,
        attemptedPoseIds: attempted,
        selectedCounts: {
          ...prev.selectedCounts,
          [poseId]: (prev.selectedCounts?.[poseId] || 0) + 1,
        },
      }
    })
  }, [])

  const setSelectedPoseId = useCallback(
    (poseId) => {
      setSelectedPoseIdState(poseId)
      if (poseId) {
        recordPoseAttempt(poseId)
      }
    },
    [recordPoseAttempt],
  )

  const toggleSavePose = useCallback((poseId) => {
    setSavedPoseIds((prev) =>
      prev.includes(poseId)
        ? prev.filter((id) => id !== poseId)
        : [...prev, poseId],
    )
  }, [])

  const isPoseSaved = useCallback(
    (poseId) => savedPoseIds.includes(poseId),
    [savedPoseIds],
  )

  const updatePreference = useCallback((key, value) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: value,
    }))
  }, [])

  const resetPreferences = useCallback(() => {
    setPreferences({ ...DEFAULT_USER_PREFERENCES })
  }, [])

  const toggleLikePose = useCallback((poseId) => {
    if (!poseId) return
    setInteractionHistory((prev) => {
      const alreadyLiked = prev.likedPoseIds.includes(poseId)
      return {
        ...prev,
        likedPoseIds: alreadyLiked
          ? prev.likedPoseIds.filter((id) => id !== poseId)
          : [...prev.likedPoseIds, poseId],
        dislikedPoseIds: prev.dislikedPoseIds.filter((id) => id !== poseId),
      }
    })
  }, [])

  const toggleDislikePose = useCallback((poseId) => {
    if (!poseId) return
    setInteractionHistory((prev) => {
      const alreadyDisliked = prev.dislikedPoseIds.includes(poseId)
      return {
        ...prev,
        dislikedPoseIds: alreadyDisliked
          ? prev.dislikedPoseIds.filter((id) => id !== poseId)
          : [...prev.dislikedPoseIds, poseId],
        likedPoseIds: prev.likedPoseIds.filter((id) => id !== poseId),
      }
    })
  }, [])

  const clearRecommendationHistory = useCallback(() => {
    setInteractionHistory({ ...DEFAULT_INTERACTION_HISTORY })
  }, [])

  const selectedPose =
    POSES_DATA.find((pose) => pose.id === selectedPoseId) || null

  const savedPoses = POSES_DATA.filter((pose) => savedPoseIds.includes(pose.id))

  return (
    <PoseLibraryContext.Provider
      value={{
        poses: POSES_DATA,
        savedPoseIds,
        savedPoses,
        selectedPose,
        selectedPoseId,
        setSelectedPoseId,
        toggleSavePose,
        isPoseSaved,
        preferences,
        updatePreference,
        resetPreferences,
        interactionHistory,
        toggleLikePose,
        toggleDislikePose,
        recordPoseAttempt,
        clearRecommendationHistory,
      }}
    >
      {children}
    </PoseLibraryContext.Provider>
  )
}
