import { AlertTriangle, Hand, Loader2, Sparkles } from 'lucide-react'

const PHASE_LABELS = {
  disabled: {
    label: 'Disabled',
    badge: 'border-line bg-canvas text-slate-700',
  },
  loading: {
    label: 'Loading Model...',
    badge: 'border-sky-500/35 bg-pastel-blue text-primary',
  },
  listening: {
    label: 'Listening for Gesture',
    badge: 'border-emerald-500/35 bg-pastel-mint text-emerald-800',
  },
  stabilizing: {
    label: 'Holding Index Finger...',
    badge: 'border-violet-400/50 bg-pastel-lavender text-violet-800',
  },
  countdown: {
    label: 'Countdown Active',
    badge: 'border-sky-400/50 bg-pastel-blue text-primary',
  },
  cooldown_release: {
    label: 'Release Gesture to Reset',
    badge: 'border-amber-500/35 bg-pastel-yellow text-amber-800',
  },
  error: {
    label: 'Model Error',
    badge: 'border-rose-500/35 bg-rose-100 text-rose-800',
  },
}

const GESTURE_DISPLAY = {
  Pointing_Up: 'Index Finger Up (Trigger)',
  Open_Palm: 'Open Palm (Cancel)',
  Closed_Fist: 'Closed Fist',
  Thumb_Up: 'Thumb Up',
  Thumb_Down: 'Thumb Down',
  Victory: 'Victory',
  ILoveYou: 'I Love You',
  None: 'None',
}

export function GestureControls({
  enabled,
  onToggleEnabled,
  isCameraActive,
  confidenceThreshold,
  onChangeThreshold,
  gestureState,
}) {
  const {
    modelStatus,
    modelError,
    delegate,
    detectedGesture,
    gesturePhase,
    holdProgress,
  } = gestureState

  const phaseMeta = PHASE_LABELS[gesturePhase] || PHASE_LABELS.disabled

  return (
    <div className="panel p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Hand className="h-4 w-4 text-violet-800" />
          <span>Gesture Recognition</span>
        </div>

        <button
          type="button"
          onClick={onToggleEnabled}
          aria-pressed={enabled}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition ${
            enabled
              ? 'border-violet-400/50 bg-pastel-lavender text-violet-800'
              : 'border-line bg-canvas text-slate-700 hover:bg-canvas'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              enabled ? 'bg-emerald-400' : 'bg-zinc-500'
            }`}
          />
          <span>Gesture Control: {enabled ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Clear Instruction */}
      <div className="mt-3 rounded-xl border border-violet-500/25 bg-pastel-lavender p-3 text-xs leading-relaxed text-violet-800">
        <p className="font-medium">
          Raise your index finger to start the countdown, then strike your pose.
        </p>
        <p className="mt-1 text-[11px] text-violet-800">
          Show an open palm during the countdown to cancel hands-free.
        </p>
      </div>

      {/* Gesture Status & Metrics */}
      <dl className="mt-4 space-y-2 text-xs">
        <div className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2">
          <dt className="text-muted">Gesture Status</dt>
          <dd>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${phaseMeta.badge}`}
            >
              {modelStatus === 'loading' && (
                <Loader2 className="h-3 w-3 animate-spin" />
              )}
              {phaseMeta.label}
            </span>
          </dd>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2">
          <dt className="text-muted">Detected Gesture</dt>
          <dd className="font-medium text-slate-700">
            {!isCameraActive || !enabled
              ? 'Inactive'
              : detectedGesture
                ? `${
                    GESTURE_DISPLAY[detectedGesture.name] ||
                    detectedGesture.name
                  }${
                    detectedGesture.handedness &&
                    detectedGesture.handedness !== 'Unknown'
                      ? ` (${detectedGesture.handedness})`
                      : ''
                  }`
                : 'No hand detected'}
          </dd>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2">
          <dt className="text-muted">Confidence</dt>
          <dd className="font-mono font-medium text-primary">
            {!isCameraActive || !enabled || !detectedGesture
              ? '—'
              : `${(detectedGesture.confidence * 100).toFixed(0)}%`}
          </dd>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2">
          <dt className="text-muted">Inference Runtime</dt>
          <dd className="font-medium text-slate-700">
            {delegate ? `MediaPipe (${delegate})` : 'Not Loaded'}
          </dd>
        </div>
      </dl>

      {/* 800ms Hold Stability Bar */}
      {gesturePhase === 'stabilizing' && (
        <div className="mt-3 space-y-1">
          <div className="flex justify-between text-[11px] text-violet-800">
            <span>Hold steady (~800ms)...</span>
            <span>{holdProgress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-sky-400 transition-all duration-75"
              style={{ width: `${holdProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Confidence Threshold Control */}
      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="gesture-threshold" className="text-muted">
            Confidence Threshold
          </label>
          <span className="font-mono text-slate-700">
            {confidenceThreshold.toFixed(2)}
          </span>
        </div>
        <input
          id="gesture-threshold"
          type="range"
          min="0.60"
          max="0.95"
          step="0.05"
          value={confidenceThreshold}
          onChange={(e) => onChangeThreshold(Number(e.target.value))}
          className="w-full accent-violet-500"
        />
      </div>

      {/* Model Loading / Network Error */}
      {modelError && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-100 p-3 text-xs text-rose-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-800" />
          <span>{modelError}</span>
        </div>
      )}

      {/* Clear Distinction Note */}
      <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
        <span>
          Live MediaPipe hand gesture recognition runs separately from the
          static body skeleton overlay preview.
        </span>
      </p>
    </div>
  )
}
