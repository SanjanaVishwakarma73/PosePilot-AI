import { useEffect, useRef } from 'react'
import { POSE_CONNECTIONS } from '../../services/poseLandmarker'
import { DEFAULT_MIN_VISIBILITY, isValidLandmark } from '../../utils/poseGeometry'

function computeContainedVideoBox(containerW, containerH, videoW, videoH) {
  if (!containerW || !containerH || !videoW || !videoH) {
    return null
  }
  const scale = Math.min(containerW / videoW, containerH / videoH)
  const renderW = videoW * scale
  const renderH = videoH * scale
  return {
    offsetX: (containerW - renderW) / 2,
    offsetY: (containerH - renderH) / 2,
    renderW,
    renderH,
  }
}

function drawArrow(ctx, x, y, dx, dy, color) {
  const mag = Math.hypot(dx, dy)
  if (mag < 1e-4) return
  const nx = dx / mag
  const ny = dy / mag
  const length = 26
  const startX = x + nx * 8
  const startY = y + ny * 8
  const endX = startX + nx * length
  const endY = startY + ny * length

  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.moveTo(startX, startY)
  ctx.lineTo(endX, endY)
  ctx.stroke()

  const headLen = 7
  const angle = Math.atan2(ny, nx)
  ctx.beginPath()
  ctx.moveTo(endX, endY)
  ctx.lineTo(
    endX - headLen * Math.cos(angle - Math.PI / 6),
    endY - headLen * Math.sin(angle - Math.PI / 6),
  )
  ctx.lineTo(
    endX - headLen * Math.cos(angle + Math.PI / 6),
    endY - headLen * Math.sin(angle + Math.PI / 6),
  )
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function PoseOverlay({
  videoRef,
  isCameraActive,
  mirrored,
  visible,
  subscribeLandmarks,
  subscribeAnalysisOverlay,
  showReferenceSkeleton = false,
  showDirectionArrows = true,
  minVisibility = DEFAULT_MIN_VISIBILITY,
}) {
  const canvasRef = useRef(null)
  const latestLandmarksRef = useRef(null)
  const latestAnalysisRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = (landmarks) => {
      latestLandmarksRef.current = landmarks

      const dpr = window.devicePixelRatio || 1
      const cssW = canvas.clientWidth
      const cssH = canvas.clientHeight

      if (!cssW || !cssH) return
      const targetW = Math.round(cssW * dpr)
      const targetH = Math.round(cssH * dpr)
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW
        canvas.height = targetH
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cssW, cssH)

      if (!visible || !isCameraActive || !Array.isArray(landmarks)) {
        return
      }

      const videoEl = videoRef.current
      const box = computeContainedVideoBox(
        cssW,
        cssH,
        videoEl?.videoWidth,
        videoEl?.videoHeight,
      )
      if (!box) return

      const toCanvasPoint = (lm) => {
        const normX = mirrored ? 1 - lm.x : lm.x
        return {
          x: box.offsetX + normX * box.renderW,
          y: box.offsetY + lm.y * box.renderH,
        }
      }

      const analysis = latestAnalysisRef.current
      const jointStatuses = analysis?.jointStatuses || {}

      // 1) Optional Reference Skeleton Overlay (dashed lavender guide anchored to user scale)
      if (
        showReferenceSkeleton &&
        Array.isArray(analysis?.referenceNormalizedLandmarks) &&
        analysis?.normalization
      ) {
        const { origin, scale, aspectRatio } = analysis.normalization
        const refNorm = analysis.referenceNormalizedLandmarks

        const projectRefPoint = (rLm) => {
          if (!rLm?.valid) return null
          const imgX = (rLm.x * scale + origin.x) / (aspectRatio || 1)
          const imgY = rLm.y * scale + origin.y
          return toCanvasPoint({ x: imgX, y: imgY })
        }

        ctx.save()
        ctx.setLineDash([5, 5])
        ctx.strokeStyle = 'rgba(196, 181, 253, 0.55)'
        ctx.lineWidth = 2

        for (const conn of POSE_CONNECTIONS) {
          const p1 = projectRefPoint(refNorm[conn.start])
          const p2 = projectRefPoint(refNorm[conn.end])
          if (!p1 || !p2) continue
          ctx.beginPath()
          ctx.moveTo(p1.x, p1.y)
          ctx.lineTo(p2.x, p2.y)
          ctx.stroke()
        }

        ctx.setLineDash([])
        for (const rLm of refNorm) {
          const pt = projectRefPoint(rLm)
          if (!pt) continue
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2)
          ctx.strokeStyle = 'rgba(196, 181, 253, 0.75)'
          ctx.lineWidth = 1.5
          ctx.stroke()
        }
        ctx.restore()
      }

      // 2) Live Detected Bone Connections
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      for (const conn of POSE_CONNECTIONS) {
        const startLm = landmarks[conn.start]
        const endLm = landmarks[conn.end]
        if (
          !isValidLandmark(startLm, minVisibility) ||
          !isValidLandmark(endLm, minVisibility)
        ) {
          continue
        }

        const p1 = toCanvasPoint(startLm)
        const p2 = toCanvasPoint(endLm)

        const sStatus = jointStatuses[conn.start]
        const eStatus = jointStatuses[conn.end]

        if (sStatus === 'needs_adjustment' || eStatus === 'needs_adjustment') {
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.88)'
        } else if (
          sStatus === 'within_tolerance' &&
          eStatus === 'within_tolerance'
        ) {
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.88)'
        } else {
          const gradient = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y)
          gradient.addColorStop(0, 'rgba(167, 139, 250, 0.9)')
          gradient.addColorStop(1, 'rgba(56, 189, 248, 0.9)')
          ctx.strokeStyle = gradient
        }

        ctx.lineWidth = 2.75
        ctx.beginPath()
        ctx.moveTo(p1.x, p1.y)
        ctx.lineTo(p2.x, p2.y)
        ctx.stroke()
      }

      // 3) Live Detected Joint Landmarks
      for (let i = 0; i < landmarks.length; i += 1) {
        const lm = landmarks[i]
        if (!isValidLandmark(lm, minVisibility)) continue

        const pt = toCanvasPoint(lm)
        const isMajorJoint = i >= 11 && i <= 28
        const status = jointStatuses[i]

        let fill = i % 2 === 0 ? '#38bdf8' : '#a78bfa'
        if (status === 'within_tolerance') fill = '#34d399'
        else if (status === 'needs_adjustment') fill = '#fbbf24'

        if (status === 'needs_adjustment') {
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, 8, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(251, 191, 36, 0.22)'
          ctx.fill()
        }

        ctx.beginPath()
        ctx.arc(pt.x, pt.y, isMajorJoint ? 4.8 : 3.2, 0, Math.PI * 2)
        ctx.fillStyle = fill
        ctx.fill()
        ctx.lineWidth = 1.5
        ctx.strokeStyle = '#090a10'
        ctx.stroke()
      }

      // 4) Optional Directional Correction Arrows
      if (showDirectionArrows && Array.isArray(analysis?.directionalCues)) {
        for (const cue of analysis.directionalCues) {
          const lm = landmarks[cue.landmarkIndex]
          if (!isValidLandmark(lm, minVisibility)) continue
          const pt = toCanvasPoint(lm)
          drawArrow(ctx, pt.x, pt.y, cue.dx, cue.dy, '#fbbf24')
        }
      }
    }

    const unsubscribeLandmarks = subscribeLandmarks(draw)
    const unsubscribeAnalysis = subscribeAnalysisOverlay
      ? subscribeAnalysisOverlay((payload) => {
          latestAnalysisRef.current = payload
          draw(latestLandmarksRef.current)
        })
      : () => {}

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            draw(latestLandmarksRef.current)
          })
        : null
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement)
    }

    return () => {
      unsubscribeLandmarks()
      unsubscribeAnalysis()
      resizeObserver?.disconnect()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }, [
    isCameraActive,
    minVisibility,
    mirrored,
    showDirectionArrows,
    showReferenceSkeleton,
    subscribeAnalysisOverlay,
    subscribeLandmarks,
    videoRef,
    visible,
  ])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  )
}
