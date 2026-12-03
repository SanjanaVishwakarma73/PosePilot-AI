import { Activity, AlertTriangle, Loader2 } from 'lucide-react'

const CAMERA_FEED_LABELS = {
  idle: { badge: 'Standby', feed: 'Disconnected', tone: 'text-zinc-300' },
  requesting: { badge: 'Connecting', feed: 'Requesting permission...', tone: 'text-sky-300' },
  active: { badge: 'Live', feed: 'Connected (Local)', tone: 'text-emerald-300' },
  denied: { badge: 'Blocked', feed: 'Permission denied', tone: 'text-amber-300' },
  unavailable: { badge: 'Unavailable', feed: 'No camera detected', tone: 'text-rose-300' },
  error: { badge: 'Error', feed: 'Stream error', tone: 'text-rose-300' },
}

const POSE_MODEL_LABELS = {
  idle: { label: 'Idle', tone: 'text-zinc-400' },
  loading: { label: 'Loading Lite Model...', tone: 'text-sky-300' },
  ready: { label: 'Ready', tone: 'text-emerald-300' },
  error: { label: 'Load Error', tone: 'text-rose-300' },
}

export function DetectionStatus({
  cameraStatus,
  videoInfo,
  skeletonOverlay,
  poseDetection,
  poseIntervalMs,
  onChangePoseIntervalMs,
}) {
  const camMeta = CAMERA_FEED_LABELS[cameraStatus] || CAMERA_FEED_LABELS.idle
  const {
    modelStatus,
    modelError,
    delegate,
    personDetected,
    visibleCount,
    avgVisibility,
    fullBodyVisible,
    fps,
    latencyMs,
  } = poseDetection

  const modelMeta = POSE_MODEL_LABELS[modelStatus] || POSE_MODEL_LABELS.idle
  const isLive = cameraStatus === 'active' && modelStatus === 'ready'

  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Activity className="h-4 w-4 text-sky-400" />
          <span>Pose Detection Status</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
          {modelStatus === 'loading' && (
            <Loader2 className="h-3 w-3 animate-spin text-sky-300" />
          )}
          {camMeta.badge}
        </span>
      </div>

      <dl className="mt-4 space-y-2 text-xs">
        <div className="flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2">
          <dt className="text-zinc-400">Camera Feed</dt>
          <dd className={`font-medium ${camMeta.tone}`}>
            {camMeta.feed}
            {cameraStatus === 'active' && videoInfo?.width && videoInfo?.height
              ? ` (${videoInfo.width}×${videoInfo.height})`
              : ''}
          </dd>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2">
          <dt className="text-zinc-400">Pose Model (Lite)</dt>
          <dd className={`font-medium ${modelMeta.tone}`}>
            {modelMeta.label}
            {delegate ? ` (${delegate})` : ''}
          </dd>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2">
          <dt className="text-zinc-400">Person Detected</dt>
          <dd
            className={`font-medium ${
              !isLive
                ? 'text-zinc-400'
                : personDetected
                  ? 'text-emerald-300'
                  : 'text-amber-300'
            }`}
          >
            {!isLive ? '—' : personDetected ? 'Detected' : 'Not Detected'}
          </dd>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-white/5 bg-black/25 px-3 py-2">
            <dt className="text-[11px] text-zinc-400">Visible Landmarks</dt>
            <dd className="mt-0.5 font-mono font-semibold text-white">
              {isLive ? `${visibleCount} / 33` : '0 / 33'}
            </dd>
          </div>
          <div className="rounded-lg border border-white/5 bg-black/25 px-3 py-2">
            <dt className="text-[11px] text-zinc-400">Avg Visibility</dt>
            <dd className="mt-0.5 font-mono font-semibold text-sky-300">
              {isLive && personDetected
                ? `${Math.round(avgVisibility * 100)}%`
                : '—'}
            </dd>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-white/5 bg-black/25 px-3 py-2">
            <dt className="text-[11px] text-zinc-400">Full-Body Frame</dt>
            <dd
              className={`mt-0.5 font-medium ${
                !isLive || !personDetected
                  ? 'text-zinc-400'
                  : fullBodyVisible
                    ? 'text-emerald-300'
                    : 'text-amber-300'
              }`}
            >
              {!isLive || !personDetected
                ? '—'
                : fullBodyVisible
                  ? 'Full Body'
                  : 'Partial'}
            </dd>
          </div>
          <div className="rounded-lg border border-white/5 bg-black/25 px-3 py-2">
            <dt className="text-[11px] text-zinc-400">Pose Inference</dt>
            <dd className="mt-0.5 font-mono font-medium text-violet-300">
              {isLive ? `${fps} FPS · ${latencyMs} ms` : '—'}
            </dd>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2">
          <dt className="text-zinc-400">Skeleton Overlay</dt>
          <dd className="font-medium text-violet-300">
            {!skeletonOverlay
              ? 'Hidden'
              : cameraStatus === 'active'
                ? 'Live Tracking'
                : 'Static Reference Preview'}
          </dd>
        </div>
      </dl>

      {/* Inference Rate Selector for CPU Laptops */}
      <div className="mt-3 flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2 text-xs">
        <span className="text-zinc-400">Inference Cadence</span>
        <div className="inline-flex gap-1">
          {[
            { label: 'Smooth', ms: 60 },
            { label: 'CPU Eco', ms: 120 },
          ].map((opt) => (
            <button
              key={opt.ms}
              type="button"
              onClick={() => onChangePoseIntervalMs(opt.ms)}
              className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                poseIntervalMs === opt.ms
                  ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {modelError && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{modelError}</span>
        </div>
      )}
    </div>
  )
}
