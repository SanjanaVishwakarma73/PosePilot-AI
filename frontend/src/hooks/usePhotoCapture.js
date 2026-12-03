import { useCallback, useEffect, useRef, useState } from 'react'
import { captureVideoFrame, downloadCapturedPhoto } from '../utils/captureImage'
import {
  clearStoredPhotos,
  deleteStoredPhoto,
  loadStoredPhotos,
  saveStoredPhoto,
} from '../utils/photoStorage'
import { playShutterSound } from '../utils/studioAudio'

function createPhotoId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function usePhotoCapture({ videoRef, isCameraActive, soundEnabled }) {
  const [photos, setPhotos] = useState([])
  const [captureFormat, setCaptureFormat] = useState('jpeg')
  const [saveMirrored, setSaveMirrored] = useState(true)
  const [shutterFlash, setShutterFlash] = useState(false)
  const [captureError, setCaptureError] = useState(null)
  const [persistLocally, setPersistLocally] = useState(false)
  const [storageError, setStorageError] = useState(null)

  const captureLockRef = useRef(false)
  const lastCaptureAtRef = useRef(0)
  const flashTimeoutRef = useRef(null)

  const capturePhoto = useCallback(
    (source = 'manual', poseMetadata = null) => {
      if (!isCameraActive) {
        setCaptureError('Start the camera before capturing a photograph.')
        return null
      }

      const now = Date.now()
      if (captureLockRef.current || now - lastCaptureAtRef.current < 450) {
        return null
      }

      captureLockRef.current = true
      setCaptureError(null)

      try {
        const frame = captureVideoFrame(videoRef.current, {
          format: captureFormat,
          mirror: saveMirrored,
        })

        lastCaptureAtRef.current = now

        const newPhoto = {
          id: createPhotoId(),
          ...frame,
          mirrored: saveMirrored,
          source,
          poseAnalysis: poseMetadata || null,
        }

        if (soundEnabled) {
          playShutterSound()
        }

        if (flashTimeoutRef.current !== null) {
          window.clearTimeout(flashTimeoutRef.current)
        }
        setShutterFlash(true)
        flashTimeoutRef.current = window.setTimeout(() => {
          setShutterFlash(false)
          flashTimeoutRef.current = null
        }, 220)

        setPhotos((prev) => [newPhoto, ...prev])

        if (persistLocally) {
          saveStoredPhoto(newPhoto).catch((err) => {
            setStorageError(
              err?.message || 'Unable to persist photo in IndexedDB.',
            )
          })
        }

        return newPhoto
      } catch (err) {
        setCaptureError(err?.message || 'Unable to capture photograph.')
        return null
      } finally {
        captureLockRef.current = false
      }
    },
    [
      captureFormat,
      isCameraActive,
      persistLocally,
      saveMirrored,
      soundEnabled,
      videoRef,
    ],
  )

  const deletePhoto = useCallback(
    (id) => {
      setPhotos((prev) => prev.filter((item) => item.id !== id))
      if (persistLocally) {
        deleteStoredPhoto(id).catch(() => {})
      }
    },
    [persistLocally],
  )

  const togglePersistLocally = useCallback(
    async (enable) => {
      setStorageError(null)
      if (!enable) {
        setPersistLocally(false)
        return
      }

      try {
        const existing = await loadStoredPhotos()
        for (const photo of photos) {
          await saveStoredPhoto(photo)
        }
        setPhotos((prev) => {
          const seen = new Set(prev.map((p) => p.id))
          const merged = [...prev]
          for (const row of existing) {
            if (!seen.has(row.id)) {
              merged.push(row)
            }
          }
          merged.sort(
            (a, b) => new Date(b.capturedAt) - new Date(a.capturedAt),
          )
          return merged
        })
        setPersistLocally(true)
      } catch (err) {
        setPersistLocally(false)
        setStorageError(
          err?.message || 'IndexedDB storage permission failed in this browser.',
        )
      }
    },
    [photos],
  )

  const clearPersistedGallery = useCallback(async () => {
    setStorageError(null)
    try {
      await clearStoredPhotos()
      setPhotos([])
    } catch (err) {
      setStorageError(err?.message || 'Unable to clear stored browser photos.')
    }
  }, [])

  const downloadPhoto = useCallback((photo, formatOverride) => {
    downloadCapturedPhoto(photo, formatOverride)
  }, [])

  useEffect(() => {
    return () => {
      if (flashTimeoutRef.current !== null) {
        window.clearTimeout(flashTimeoutRef.current)
      }
    }
  }, [])

  return {
    photos,
    captureFormat,
    setCaptureFormat,
    saveMirrored,
    setSaveMirrored,
    shutterFlash,
    captureError,
    persistLocally,
    storageError,
    capturePhoto,
    deletePhoto,
    downloadPhoto,
    togglePersistLocally,
    clearPersistedGallery,
  }
}
