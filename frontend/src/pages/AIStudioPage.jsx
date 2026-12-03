import { CameraFramingPanel } from '../components/studio/CameraFramingPanel'
import { Aperture, Compass, ShieldCheck } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { StudioViewport } from '../components/camera/StudioViewport'
import { StudioPanels } from '../components/guidance/StudioPanels'
import { RecommendationPanel } from '../components/recommendations/RecommendationPanel'
import { CaptureControls } from '../components/studio/CaptureControls'
import { GestureControls } from '../components/studio/GestureControls'
import { PhotoGallery } from '../components/studio/PhotoGallery'
import { useCountdown } from '../hooks/useCountdown'
import { useGestureRecognition } from '../hooks/useGestureRecognition'
import { usePhotoCapture } from '../hooks/usePhotoCapture'
import { usePoseAnalysis } from '../hooks/usePoseAnalysis'
import { usePoseDetection } from '../hooks/usePoseDetection'
import { usePoseLibrary } from '../hooks/usePoseLibrary'
import { usePoseRecommendations } from '../hooks/usePoseRecommendations'
import { useWebcam } from '../hooks/useWebcam'

export function AIStudioPage() {
  const [gridMode, setGridMode] = useState('thirds')
  const [skeletonOverlay, setSkeletonOverlay] = useState(true)
  const [showReferenceSkeleton, setShowReferenceSkeleton] = useState(true)
  const [showDirectionArrows, setShowDirectionArrows] = useState(true)
  const [gestureEnabled, setGestureEnabled] = useState(true)
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.8)
  const [poseIntervalMs, setPoseIntervalMs] = useState(60)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [manualMode, setManualMode] = useState('immediate')

  const pendingSourceRef = useRef('manual')
  const sharedInferenceBusyRef = useRef(false)
  const latestPoseMetaRef = useRef(null)

  const { poses, selectedPose, selectedPoseId, setSelectedPoseId } =
    usePoseLibrary()
  const webcam = useWebcam()

  const poseDetection = usePoseDetection({
    videoRef: webcam.videoRef,
    isCameraActive: webcam.isActive,
    selectedDeviceId: webcam.selectedDeviceId,
    mirrored: webcam.mirrored,
    enabled: true,
    inferenceIntervalMs: poseIntervalMs,
    sharedBusyRef: sharedInferenceBusyRef,
  })

  const poseAnalysis = usePoseAnalysis({
    poseDetection,
    videoRef: webcam.videoRef,
    isCameraActive: webcam.isActive,
    mirrored: webcam.mirrored,
    selectedPose,
  })

  const recommendationResult = usePoseRecommendations({
    features: poseAnalysis.features,
    videoInfo: webcam.videoInfo,
    topK: 5,
  })

  useEffect(() => {
    const sr = poseAnalysis.scoreResult
    if (selectedPose && sr?.status === 'ready') {
      latestPoseMetaRef.current = {
        referencePoseId: selectedPose.id,
        referencePoseTitle: selectedPose.title,
        overallScore: sr.overallScore,
        label: sr.label,
        mirroredMatch: Boolean(sr.similarityBreakdown?.mirroredMatch),
      }
    } else if (selectedPose) {
      latestPoseMetaRef.current = {
        referencePoseId: selectedPose.id,
        referencePoseTitle: selectedPose.title,
        overallScore: null,
        label: sr?.label || 'Not Analyzed',
        mirroredMatch: false,
      }
    } else {
      latestPoseMetaRef.current = null
    }
  }, [poseAnalysis.scoreResult, selectedPose])

  const photoCapture = usePhotoCapture({
    videoRef: webcam.videoRef,
    isCameraActive: webcam.isActive,
    soundEnabled,
  })

  const countdown = useCountdown({
    soundEnabled,
    onComplete: () => {
      photoCapture.capturePhoto(
        pendingSourceRef.current,
        latestPoseMetaRef.current,
      )
    },
  })

  const { cancelCountdown, startCountdown } = countdown

  const triggerGestureCountdown = useCallback(() => {
    pendingSourceRef.current = 'gesture'
    startCountdown()
  }, [startCountdown])

  const gestureState = useGestureRecognition({
    videoRef: webcam.videoRef,
    isCameraActive: webcam.isActive,
    enabled: gestureEnabled,
    confidenceThreshold,
    isCountdownActive: countdown.isActive,
    sharedBusyRef: sharedInferenceBusyRef,
    onTriggerCountdown: triggerGestureCountdown,
    onCancelCountdown: cancelCountdown,
  })

  const handleManualCapture = useCallback(() => {
    if (!webcam.isActive || countdown.isActive) return
    if (manualMode === 'timer') {
      pendingSourceRef.current = 'manual'
      startCountdown()
    } else {
      photoCapture.capturePhoto('manual', latestPoseMetaRef.current)
    }
  }, [
    countdown.isActive,
    manualMode,
    photoCapture,
    startCountdown,
    webcam.isActive,
  ])

  const handleRetake = useCallback(
    (photoId) => {
      photoCapture.deletePhoto(photoId)
      if (!webcam.isActive || countdown.isActive) return
      pendingSourceRef.current = 'manual'
      startCountdown()
    },
    [countdown.isActive, photoCapture, startCountdown, webcam.isActive],
  )

  useEffect(() => {
    if (!webcam.isActive) {
      cancelCountdown()
    }
  }, [cancelCountdown, webcam.isActive])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.code !== 'Space' || event.repeat) return

      const target = event.target
      const tagName = target?.tagName?.toUpperCase()
      if (
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        tagName === 'BUTTON' ||
        tagName === 'A' ||
        target?.isContentEditable
      ) {
        return
      }

      if (!webcam.isActive || countdown.isActive) return
      event.preventDefault()
      handleManualCapture()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [countdown.isActive, handleManualCapture, webcam.isActive])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Studio Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200">
            <Aperture className="h-3.5 w-3.5 text-sky-400" />
            <span>AI Studio · Phase 4 Pose Recommendations & Scoring</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Photography Guidance Studio
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Real-time reference pose matching, 0–100 experimental alignment
            scoring, corrective feedback, and hands-free gesture photography.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="studio-pose-select"
              className="text-xs font-medium text-zinc-400"
            >
              Quick Reference:
            </label>
            <select
              id="studio-pose-select"
              value={selectedPoseId}
              onChange={(e) => setSelectedPoseId(e.target.value)}
              className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs text-zinc-100 focus:border-violet-400 focus:outline-none"
            >
              <option value="">None selected</option>
              {poses.map((pose) => (
                <option key={pose.id} value={pose.id}>
                  {pose.title} ({pose.category})
                </option>
              ))}
            </select>
          </div>

          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/10"
          >
            <Compass className="h-3.5 w-3.5 text-sky-400" />
            <span>Browse All Poses</span>
          </Link>
        </div>
      </div>

      {/* Local Privacy & Phase Status Banner */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-sky-500/25 bg-sky-500/5 px-4 py-3 text-xs text-sky-100">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
        <p className="leading-relaxed text-zinc-300">
          <strong className="text-white">Private Local Analysis:</strong> Webcam
          frames, 33-point landmarks, pose matching scores, and captured photos
          stay strictly inside your browser. Scores are experimental photography
          guides and never block manual or gesture capture.
        </p>
      </div>

      {/* Main Studio Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <StudioViewport
            gridMode={gridMode}
            onChangeGridMode={setGridMode}
            skeletonOverlay={skeletonOverlay}
            onToggleSkeletonOverlay={() => setSkeletonOverlay((prev) => !prev)}
            selectedPose={selectedPose}
            webcam={webcam}
            countdown={countdown}
            shutterFlash={photoCapture.shutterFlash}
            poseDetection={poseDetection}
            poseAnalysis={poseAnalysis}
            showReferenceSkeleton={showReferenceSkeleton}
            onToggleReferenceSkeleton={() =>
              setShowReferenceSkeleton((prev) => !prev)
            }
            showDirectionArrows={showDirectionArrows}
            onToggleDirectionArrows={() =>
              setShowDirectionArrows((prev) => !prev)
            }
          />

          <CaptureControls
            isCameraActive={webcam.isActive}
            isCountdownActive={countdown.isActive}
            countdownDuration={countdown.duration}
            onChangeCountdownDuration={countdown.setDuration}
            manualMode={manualMode}
            onChangeManualMode={setManualMode}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            captureFormat={photoCapture.captureFormat}
            onChangeFormat={photoCapture.setCaptureFormat}
            saveMirrored={photoCapture.saveMirrored}
            onToggleSaveMirrored={photoCapture.setSaveMirrored}
            captureError={photoCapture.captureError}
            onManualCapture={handleManualCapture}
            onCancelCountdown={countdown.cancelCountdown}
          />
        </div>

        <div className="space-y-4 lg:col-span-4">
          <GestureControls
            enabled={gestureEnabled}
            onToggleEnabled={() => setGestureEnabled((prev) => !prev)}
            isCameraActive={webcam.isActive}
            confidenceThreshold={confidenceThreshold}
            onChangeThreshold={setConfidenceThreshold}
            gestureState={gestureState}
          />
          <CameraFramingPanel
            poseDetection={poseDetection}
            isCameraActive={webcam.isActive}
            selectedPose={selectedPose}
            mirrored={photoCapture.saveMirrored}
          />

          <StudioPanels
            selectedPose={selectedPose}
            gridMode={gridMode}
            skeletonOverlay={skeletonOverlay}
            cameraStatus={webcam.status}
            videoInfo={webcam.videoInfo}
            poseDetection={poseDetection}
            poseAnalysis={poseAnalysis}
            poseIntervalMs={poseIntervalMs}
            onChangePoseIntervalMs={setPoseIntervalMs}
            onClearPose={() => setSelectedPoseId('')}
          />
        </div>
      </div>

      {/* AI Recommended Poses Section */}
      <div className="mt-8">
        <RecommendationPanel
          recommendationResult={recommendationResult}
          onTryPose={setSelectedPoseId}
        />
      </div>

      {/* Captured Photos Gallery */}
      <PhotoGallery
        photos={photoCapture.photos}
        isCameraActive={webcam.isActive}
        persistLocally={photoCapture.persistLocally}
        storageError={photoCapture.storageError}
        onTogglePersistLocally={photoCapture.togglePersistLocally}
        onClearPersistedGallery={photoCapture.clearPersistedGallery}
        onDownload={photoCapture.downloadPhoto}
        onDelete={photoCapture.deletePhoto}
        onRetake={handleRetake}
      />
    </div>
  )
}
