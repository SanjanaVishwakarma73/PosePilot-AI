import { useCallback, useEffect, useRef, useState } from 'react'

function mapMediaError(err) {
  const name = err?.name || ''
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return {
      status: 'denied',
      message:
        'Camera permission was denied. Allow camera access in your browser site settings and try again.',
    }
  }
  if (
    name === 'NotFoundError' ||
    name === 'DevicesNotFoundError' ||
    name === 'OverconstrainedError'
  ) {
    return {
      status: 'unavailable',
      message:
        'No compatible camera was found. Connect a webcam or select another camera device.',
    }
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      status: 'error',
      message:
        'Camera is currently busy or unreadable. Close other apps using the webcam and try again.',
    }
  }
  return {
    status: 'error',
    message: err?.message || 'Unable to start the camera stream.',
  }
}

function stopMediaStream(stream) {
  if (!stream) return
  for (const track of stream.getTracks()) {
    track.stop()
  }
}

function formatVideoDevices(allDevices) {
  return allDevices
    .filter((device) => device.kind === 'videoinput')
    .map((device, index) => ({
      deviceId: device.deviceId,
      label: device.label || `Camera ${index + 1}`,
    }))
}

export function useWebcam() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const requestIdRef = useRef(0)

  const [stream, setStream] = useState(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const [devices, setDevices] = useState([])
  const [selectedDeviceId, setSelectedDeviceId] = useState('')
  const [mirrored, setMirrored] = useState(true)
  const [videoInfo, setVideoInfo] = useState(null)

  const refreshDevices = useCallback(async () => {
    if (!navigator?.mediaDevices?.enumerateDevices) return []
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices()
      const videoInputs = formatVideoDevices(allDevices)
      setDevices(videoInputs)
      return videoInputs
    } catch {
      return []
    }
  }, [])

  const stopCamera = useCallback(() => {
    requestIdRef.current += 1
    stopMediaStream(streamRef.current)
    streamRef.current = null
    setStream(null)
    setVideoInfo(null)
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setError(null)
    setStatus('idle')
  }, [])

  const startCamera = useCallback(
    async (overrideDeviceId) => {
      if (!navigator?.mediaDevices?.getUserMedia) {
        setStatus('unavailable')
        setError(
          'Browser camera access is unavailable. Open PosePilot AI on localhost or HTTPS in a modern browser.',
        )
        return
      }

      const targetDeviceId =
        typeof overrideDeviceId === 'string'
          ? overrideDeviceId
          : selectedDeviceId

      const requestId = ++requestIdRef.current

      // Release any previous stream before requesting a new one.
      stopMediaStream(streamRef.current)
      streamRef.current = null
      setStream(null)
      setVideoInfo(null)
      setError(null)
      setStatus('requesting')

      const videoConstraints = targetDeviceId
        ? {
            deviceId: { exact: targetDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          }
        : {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          }

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        })

        // Guard against stale async resolution after unmount, stop, or device switch.
        if (requestId !== requestIdRef.current) {
          stopMediaStream(mediaStream)
          return
        }

        const [videoTrack] = mediaStream.getVideoTracks()
        if (videoTrack) {
          const settings = videoTrack.getSettings?.() || {}
          if (settings.deviceId) {
            setSelectedDeviceId(settings.deviceId)
          }
          videoTrack.onended = () => {
            if (streamRef.current === mediaStream) {
              streamRef.current = null
              setStream(null)
              setVideoInfo(null)
              if (videoRef.current) {
                videoRef.current.srcObject = null
              }
              setStatus('unavailable')
              setError('Camera stream ended unexpectedly.')
            }
          }
        }

        streamRef.current = mediaStream
        setStream(mediaStream)
        setStatus('active')
        await refreshDevices()
      } catch (err) {
        if (requestId !== requestIdRef.current) return
        const mapped = mapMediaError(err)
        setStatus(mapped.status)
        setError(mapped.message)
      }
    },
    [refreshDevices, selectedDeviceId],
  )

  const switchCamera = useCallback(
    async (deviceId) => {
      setSelectedDeviceId(deviceId)
      if (status === 'active' || status === 'requesting') {
        await startCamera(deviceId)
      }
    },
    [startCamera, status],
  )

  const toggleMirror = useCallback(() => {
    setMirrored((prev) => !prev)
  }, [])

  // Bind MediaStream to <video> element whenever stream changes.
  useEffect(() => {
    const videoEl = videoRef.current
    if (!videoEl) return

    if (!stream) {
      videoEl.srcObject = null
      return
    }

    videoEl.srcObject = stream

    const handleLoadedMetadata = () => {
      const [track] = stream.getVideoTracks()
      setVideoInfo({
        width: videoEl.videoWidth || null,
        height: videoEl.videoHeight || null,
        label: track?.label || 'Active Camera',
      })
      videoEl.play?.().catch(() => {
        // Autoplay with muted+playsInline normally succeeds; ignore transient rejections.
      })
    }

    if (videoEl.readyState >= 1) {
      handleLoadedMetadata()
    } else {
      videoEl.addEventListener('loadedmetadata', handleLoadedMetadata, {
        once: true,
      })
    }

    return () => {
      videoEl.removeEventListener('loadedmetadata', handleLoadedMetadata)
    }
  }, [stream])

  // Enumerate cameras on mount and watch for device changes.
  useEffect(() => {
    const mediaDevices = navigator?.mediaDevices
    if (!mediaDevices?.enumerateDevices) return

    let active = true
    mediaDevices
      .enumerateDevices()
      .then((allDevices) => {
        if (!active) return
        setDevices(formatVideoDevices(allDevices))
      })
      .catch(() => {})

    if (!mediaDevices.addEventListener) {
      return () => {
        active = false
      }
    }

    mediaDevices.addEventListener('devicechange', refreshDevices)
    return () => {
      active = false
      mediaDevices.removeEventListener('devicechange', refreshDevices)
    }
  }, [refreshDevices])

  // Always release all camera tracks when navigating away / unmounting.
  useEffect(() => {
    return () => {
      requestIdRef.current += 1
      stopMediaStream(streamRef.current)
      streamRef.current = null
    }
  }, [])

  return {
    videoRef,
    status,
    error,
    devices,
    selectedDeviceId,
    mirrored,
    videoInfo,
    isActive: status === 'active',
    isRequesting: status === 'requesting',
    startCamera,
    stopCamera,
    switchCamera,
    toggleMirror,
  }
}
