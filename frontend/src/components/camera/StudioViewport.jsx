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
    pill: 'border-line bg-canvas text-slate-700',
  },
  requesting: {
    label: 'Connecting...',
    dot: 'bg-sky-400 animate-pulse',
    pill: 'border-sky-500/35 bg-pastel-blue text-primary',
  },
  active: {
    label: 'Camera Active',
    dot: 'bg-emerald-400 animate-pulse',
    pill: 'border-emerald-500/35 bg-pastel-mint text-emerald-800',
  },
  denied: {
    label: 'Permission Denied',
    dot: 'bg-amber-400',
    pill: 'border-amber-500/35 bg-pastel-yellow text-amber-800',
  },
  unavailable: {
    label: 'Camera Unavailable',
    dot: 'bg-rose-400',
    pill: 'border-rose-500/35 bg-rose-100 text-rose-800',
  },
  error: {
    label: 'Camera Error',
    dot: 'bg-rose-400',
    pill: 'border-rose-500/35 bg-rose-100 text-rose-800',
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
    <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-slate-900/10">
      {/* Top Studio Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${badge.pill}`}
          >
            <span className={`h-2 w-2 rounded-full ${badge.dot}`} />
            {badge.label}
          </span>

          {isActive && videoInfo?.width && videoInfo?.height ? (
            <span className="hidden text-xs font-mono text-muted sm:inline">
              {videoInfo.width}×{videoInfo.height} · Local Stream
            </span>
          ) : (
            <span className="hidden text-xs text-muted sm:inline">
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
              className="max-w-44 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-xs text-slate-700 focus:border-violet-400"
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
                ? 'border-sky-400/50 bg-pastel-blue text-primary'
                : 'border-line bg-canvas text-slate-700 hover:bg-canvas'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            <span>Mirror: {mirrored ? 'On' : 'Off'}</span>
          </button>

          {/* Framing Grid Switcher */}
          <div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-line bg-canvas p-1">
            <Grid3x3 className="ml-1.5 h-3.5 w-3.5 text-primary" />
            {GRID_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeGridMode(mode.id)}
                aria-pressed={gridMode === mode.id}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  gridMode === mode.id
                    ? 'bg-pastel-blue text-primary ring-1 ring-sky-400/40'
                    : 'text-muted hover:text-slate-700'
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
                ? 'border-violet-400/50 bg-pastel-lavender text-violet-800'
                : 'border-line bg-canvas text-slate-700 hover:bg-canvas'
            }`}
          >
            {skeletonOverlay ? (
              <Eye className="h-3.5 w-3.5 text-violet-800" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-muted" />
            )}
            <span>Skeleton Overlay: {skeletonOverlay ? 'On' : 'Off'}</span>
          </button>

          {/* Primary Start / Stop Camera Action */}
          {isActive || isRequesting ? (
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-100 px-3.5 py-1.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100"
            >
              <VideoOff className="h-3.5 w-3.5" />
              <span>Stop Camera</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startCamera()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-slate-900/10 transition hover:bg-primary-hover"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Start Camera</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Viewfinder Canvas */}
      <div className="live-viewfinder relative flex aspect-video min-h-[300px] sm:min-h-[340px] w-full items-center justify-center overflow-hidden bg-[#06070c]">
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
            <div className="absolute top-0 bottom-0 left-1/3 w-px viewfinder-line bg-sky-200/80" />
            <div className="absolute top-0 bottom-0 left-2/3 w-px viewfinder-line bg-sky-200/80" />
            <div className="absolute top-1/3 right-0 left-0 h-px viewfinder-line bg-sky-200/80" />
            <div className="absolute top-2/3 right-0 left-0 h-px viewfinder-line bg-sky-200/80" />
          </div>
        )}

        {gridMode === 'golden' && (
          <div className="pointer-events-none absolute inset-4 z-10 sm:inset-5">
            <div className="absolute top-0 bottom-0 left-[38.2%] w-px viewfinder-line bg-violet-200/80" />
            <div className="absolute top-0 bottom-0 left-[61.8%] w-px viewfinder-line bg-violet-200/80" />
            <div className="absolute top-[38.2%] right-0 left-0 h-px viewfinder-line bg-violet-200/80" />
            <div className="absolute top-[61.8%] right-0 left-0 h-px viewfinder-line bg-violet-200/80" />
          </div>
        )}

        {gridMode === 'crosshair' && (
          <div className="pointer-events-none absolute inset-4 z-10 flex items-center justify-center sm:inset-5">
            <div className="absolute top-0 bottom-0 left-1/2 w-px viewfinder-line bg-white/80" />
            <div className="absolute right-0 left-0 top-1/2 h-px viewfinder-line bg-white/80" />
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
                tone="dark"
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
          <div className="relative z-20 mx-4 max-w-md rounded-2xl border border-line bg-surface p-6 text-center shadow-xl">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/30 bg-gradient-to-br from-violet-500/20 to-sky-500/20">
              {isRequesting ? (
                <Loader2 className="h-7 w-7 animate-spin text-primary" />
              ) : hasErrorState ? (
                <AlertTriangle className="h-7 w-7 text-amber-800" />
              ) : (
                <CameraOff className="h-7 w-7 text-violet-800" />
              )}
            </div>

            <h2 className="text-lg font-semibold text-ink">
              {isRequesting
                ? 'Requesting Camera Access...'
                : hasErrorState
                  ? badge.label
                  : 'Ready for Live Webcam Preview'}
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              {isRequesting
                ? 'Approve the browser camera permission prompt to start your local studio preview.'
                : error
                  ? error
                  : 'Start your webcam to preview live framing grids locally in your browser. Photos stay in your browser and can be saved locally.'}
            </p>

            <div className="mt-5 flex flex-col items-center gap-2">
              {isRequesting ? (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-100 px-5 py-2.5 text-sm font-semibold text-rose-800 transition hover:bg-rose-100"
                >
                  <VideoOff className="h-4 w-4" />
                  <span>Cancel Request</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => startCamera()}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-primary-hover"
                >
                  <Camera className="h-4 w-4" />
                  <span>{hasErrorState ? 'Retry Camera' : 'Start Camera'}</span>
                </button>
              )}

              <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                <ScanLine className="h-3.5 w-3.5 text-primary" />
                {skeletonOverlay
                  ? 'Live MediaPipe skeleton overlay will activate when camera starts'
                  : 'Skeleton overlay hidden'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Viewfinder Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-canvas px-4 py-2.5 text-[11px] text-muted sm:px-5">
        <span>
          Active Grid:{' '}
          <strong className="text-slate-700">
            {GRID_MODES.find((m) => m.id === gridMode)?.label}
          </strong>
        </span>
        <span>
          Mirror:{' '}
          <strong className="text-slate-700">
            {mirrored ? 'Mirrored' : 'Normal'}
          </strong>
        </span>
        <span>
          Skeleton Overlay:{' '}
          <strong className={skeletonOverlay ? 'text-violet-800' : 'text-muted'}>
            {!skeletonOverlay
              ? 'Hidden'
              : isActive
                ? 'Live Tracking'
                : 'Reference Preview'}
          </strong>
        </span>
        <span>
          Pose Landmarker:{' '}
          <strong className="text-primary">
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
