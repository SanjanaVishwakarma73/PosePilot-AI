import {
  AlertTriangle,
  Camera,
  CameraOff,
  Eye,
  EyeOff,
  FlipHorizontal2,
  Grid3x3,
  Loader2,
  ScanLine,
  VideoOff,
} from 'lucide-react'
import { PoseIllustration } from '../common/PoseIllustration'
import { CorrectionOverlay } from '../studio/CorrectionOverlay'
import { CountdownOverlay } from '../studio/CountdownOverlay'
import { PoseOverlay } from '../studio/PoseOverlay'

const GRID_MODES = [
  { id: 'thirds', label: 'Rule of Thirds' },
  { id: 'golden', label: 'Golden Ratio' },
  { id: 'crosshair', label: 'Center Cross' },
  { id: 'off', label: 'Grid Off' },
]

const STATUS_BADGES = {
  idle: {
    label: 'Camera Offline',
    dot: 'bg-zinc-500',
    pill: 'border-zinc-700 bg-zinc-800/80 text-zinc-300',
  },
  requesting: {
    label: 'Connecting...',
    dot: 'bg-sky-400 animate-pulse',
    pill: 'border-sky-500/35 bg-sky-500/15 text-sky-200',
  },
  active: {
    label: 'Camera Active',
    dot: 'bg-emerald-400 animate-pulse',
    pill: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200',
  },
  denied: {
    label: 'Permission Denied',
    dot: 'bg-amber-400',
    pill: 'border-amber-500/35 bg-amber-500/15 text-amber-200',
  },
  unavailable: {
    label: 'Camera Unavailable',
    dot: 'bg-rose-400',
    pill: 'border-rose-500/35 bg-rose-500/15 text-rose-200',
  },
  error: {
    label: 'Camera Error',
    dot: 'bg-rose-400',
    pill: 'border-rose-500/35 bg-rose-500/15 text-rose-200',
  },
}

export function StudioViewport({
  gridMode,
  onChangeGridMode,
  skeletonOverlay,
  onToggleSkeletonOverlay,
  selectedPose,
  webcam,
  countdown,
  shutterFlash,
  poseDetection,
  poseAnalysis,
  showReferenceSkeleton,
  onToggleReferenceSkeleton,
  showDirectionArrows,
  onToggleDirectionArrows,
}) {
  const {
    videoRef,
    status,
    error,
    devices,
    selectedDeviceId,
    mirrored,
    videoInfo,
    isActive,
    isRequesting,
    startCamera,
    stopCamera,
    switchCamera,
    toggleMirror,
  } = webcam

  const badge = STATUS_BADGES[status] || STATUS_BADGES.idle
  const hasErrorState =
    status === 'denied' || status === 'unavailable' || status === 'error'

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/60 shadow-2xl shadow-black/50 backdrop-blur-xl">
      {/* Top Studio Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-black/30 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${badge.pill}`}
          >
            <span className={`h-2 w-2 rounded-full ${badge.dot}`} />
            {badge.label}
          </span>

          {isActive && videoInfo?.width && videoInfo?.height ? (
            <span className="hidden text-xs font-mono text-zinc-400 sm:inline">
              {videoInfo.width}×{videoInfo.height} · Local Stream
            </span>
          ) : (
            <span className="hidden text-xs text-zinc-400 sm:inline">
              16:9 Studio Viewfinder · Local Feed
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Camera Selector (when multiple cameras are available) */}
          {devices.length > 1 && (
            <select
              value={selectedDeviceId}
              onChange={(e) => switchCamera(e.target.value)}
              aria-label="Select camera device"
              className="max-w-44 rounded-xl border border-white/15 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 focus:border-violet-400 focus:outline-none"
            >
              {devices.map((device, index) => (
                <option key={device.deviceId || index} value={device.deviceId}>
                  {device.label}
                </option>
              ))}
            </select>
          )}

          {/* Mirror Toggle */}
          <button
            type="button"
            onClick={toggleMirror}
            aria-pressed={mirrored}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              mirrored
                ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            <span>Mirror: {mirrored ? 'On' : 'Off'}</span>
          </button>

          {/* Framing Grid Switcher */}
          <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-black/40 p-1">
            <Grid3x3 className="ml-1.5 h-3.5 w-3.5 text-sky-400" />
            {GRID_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeGridMode(mode.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  gridMode === mode.id
                    ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {/* Skeleton Overlay Toggle */}
          <button
            type="button"
            onClick={onToggleSkeletonOverlay}
            aria-pressed={skeletonOverlay}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              skeletonOverlay
                ? 'border-violet-400/50 bg-violet-500/20 text-violet-200'
                : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
            }`}
          >
            {skeletonOverlay ? (
              <Eye className="h-3.5 w-3.5 text-violet-300" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span>Skeleton Overlay: {skeletonOverlay ? 'On' : 'Off'}</span>
          </button>

          {/* Primary Start / Stop Camera Action */}
          {isActive || isRequesting ? (
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/20 px-3.5 py-1.5 text-xs font-semibold text-rose-100 transition hover:bg-rose-500/30"
            >
              <VideoOff className="h-3.5 w-3.5" />
              <span>Stop Camera</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startCamera()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-violet-950/40 transition hover:brightness-110"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Start Camera</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Viewfinder Canvas */}
      <div className="relative flex aspect-video min-h-[340px] w-full items-center justify-center overflow-hidden bg-[#06070c]">
        <div className="studio-grid-bg pointer-events-none absolute inset-0 opacity-60" />

        {/* Ambient Studio Glow (when camera is off) */}
        {!isActive && (
          <>
            <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-violet-600/10 blur-3xl" />
            <div className="pointer-events-none absolute right-12 bottom-8 h-60 w-60 rounded-full bg-sky-500/10 blur-3xl" />
          </>
        )}

        {/* Live Local Webcam Video */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`relative z-0 h-full w-full object-contain transition-opacity duration-300 ${
            mirrored ? '-scale-x-100' : ''
          } ${isActive ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        />

        {/* Viewfinder Corner Brackets */}
        <div className="pointer-events-none absolute inset-4 z-10 border border-white/5 sm:inset-5">
          <span className="absolute -top-px -left-px h-5 w-5 border-t-2 border-l-2 border-violet-400/70" />
          <span className="absolute -top-px -right-px h-5 w-5 border-t-2 border-r-2 border-sky-400/70" />
          <span className="absolute -bottom-px -left-px h-5 w-5 border-b-2 border-l-2 border-sky-400/70" />
          <span className="absolute -bottom-px -right-px h-5 w-5 border-b-2 border-r-2 border-violet-400/70" />
        </div>

        {/* Framing Grid Overlay (preserved over live video) */}
        {gridMode === 'thirds' && (
          <div className="pointer-events-none absolute inset-4 z-10 sm:inset-5">
            <div className="absolute top-0 bottom-0 left-1/3 w-px bg-sky-400/35" />
            <div className="absolute top-0 bottom-0 left-2/3 w-px bg-sky-400/35" />
            <div className="absolute top-1/3 right-0 left-0 h-px bg-sky-400/35" />
            <div className="absolute top-2/3 right-0 left-0 h-px bg-sky-400/35" />
          </div>
        )}

        {gridMode === 'golden' && (
          <div className="pointer-events-none absolute inset-4 z-10 sm:inset-5">
            <div className="absolute top-0 bottom-0 left-[38.2%] w-px bg-violet-400/35" />
            <div className="absolute top-0 bottom-0 left-[61.8%] w-px bg-violet-400/35" />
            <div className="absolute top-[38.2%] right-0 left-0 h-px bg-violet-400/35" />
            <div className="absolute top-[61.8%] right-0 left-0 h-px bg-violet-400/35" />
          </div>
        )}

        {gridMode === 'crosshair' && (
          <div className="pointer-events-none absolute inset-4 z-10 flex items-center justify-center sm:inset-5">
            <div className="absolute top-0 bottom-0 left-1/2 w-px bg-white/25" />
            <div className="absolute right-0 left-0 top-1/2 h-px bg-white/25" />
            <div className="h-14 w-14 rounded-full border border-sky-400/45" />
          </div>
        )}

        {/* Live Detected Skeleton Overlay (when camera is active) or Static Reference Preview (when offline) */}
        {isActive && poseDetection ? (
          <PoseOverlay
            videoRef={videoRef}
            isCameraActive={isActive}
            mirrored={mirrored}
            visible={skeletonOverlay}
            subscribeLandmarks={poseDetection.subscribeLandmarks}
            subscribeAnalysisOverlay={poseAnalysis?.subscribeAnalysisOverlay}
            showReferenceSkeleton={showReferenceSkeleton}
            showDirectionArrows={showDirectionArrows}
          />
        ) : (
          skeletonOverlay && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center opacity-40">
              <PoseIllustration
                variant={selectedPose?.illustration || 'casual'}
                className="h-64 w-auto sm:h-80"
              />
            </div>
          )
        )}

        <CorrectionOverlay
          isCameraActive={isActive}
          skeletonOverlay={skeletonOverlay}
          hasReferencePose={Boolean(selectedPose)}
          showReferenceSkeleton={showReferenceSkeleton}
          onToggleReferenceSkeleton={onToggleReferenceSkeleton}
          showDirectionArrows={showDirectionArrows}
          onToggleDirectionArrows={onToggleDirectionArrows}
        />

        <CountdownOverlay
          isActive={Boolean(countdown?.isActive)}
          secondsRemaining={countdown?.secondsRemaining || 0}
          shutterFlash={Boolean(shutterFlash)}
          onCancel={countdown?.cancelCountdown}
        />

        {/* Inactive / Loading / Error Overlay Card */}
        {!isActive && (
          <div className="relative z-20 mx-4 max-w-md rounded-2xl border border-white/10 bg-[#0b0d16]/90 p-6 text-center shadow-xl backdrop-blur-md">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/30 bg-gradient-to-br from-violet-500/20 to-sky-500/20">
              {isRequesting ? (
                <Loader2 className="h-7 w-7 animate-spin text-sky-300" />
              ) : hasErrorState ? (
                <AlertTriangle className="h-7 w-7 text-amber-300" />
              ) : (
                <CameraOff className="h-7 w-7 text-violet-300" />
              )}
            </div>

            <h2 className="text-lg font-semibold text-white">
              {isRequesting
                ? 'Requesting Camera Access...'
                : hasErrorState
                  ? badge.label
                  : 'Ready for Live Webcam Preview'}
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              {isRequesting
                ? 'Approve the browser camera permission prompt to start your local studio preview.'
                : error
                  ? error
                  : 'Start your webcam to preview live framing grids locally in your browser. No video or images are uploaded or stored.'}
            </p>

            <div className="mt-5 flex flex-col items-center gap-2">
              {isRequesting ? (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/20 px-5 py-2.5 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/30"
                >
                  <VideoOff className="h-4 w-4" />
                  <span>Cancel Request</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => startCamera()}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/40 transition hover:brightness-110"
                >
                  <Camera className="h-4 w-4" />
                  <span>{hasErrorState ? 'Retry Camera' : 'Start Camera'}</span>
                </button>
              )}

              <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
                <ScanLine className="h-3.5 w-3.5 text-sky-400" />
                {skeletonOverlay
                  ? 'Live MediaPipe skeleton overlay will activate when camera starts'
                  : 'Skeleton overlay hidden'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Viewfinder Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-black/40 px-4 py-2.5 text-[11px] text-zinc-400 sm:px-5">
        <span>
          Active Grid:{' '}
          <strong className="text-zinc-200">
            {GRID_MODES.find((m) => m.id === gridMode)?.label}
          </strong>
        </span>
        <span>
          Mirror:{' '}
          <strong className="text-zinc-200">
            {mirrored ? 'Mirrored' : 'Normal'}
          </strong>
        </span>
        <span>
          Skeleton Overlay:{' '}
          <strong className={skeletonOverlay ? 'text-violet-300' : 'text-zinc-400'}>
            {!skeletonOverlay
              ? 'Hidden'
              : isActive
                ? 'Live Tracking'
                : 'Reference Preview'}
          </strong>
        </span>
        <span>
          Pose Landmarker:{' '}
          <strong className="text-sky-300">
            {!isActive
              ? 'Standby'
              : poseDetection?.modelStatus === 'ready'
                ? `Ready (${poseDetection.delegate || 'CPU'})`
                : poseDetection?.modelStatus === 'loading'
                  ? 'Loading...'
                  : poseDetection?.modelStatus === 'error'
                    ? 'Error'
                    : 'Standby'}
          </strong>
        </span>
      </div>
    </section>
  )
}
