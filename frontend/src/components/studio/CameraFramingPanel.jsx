
import { Camera, CheckCircle, Move } from 'lucide-react'
import { useCameraFraming } from '../../hooks/useCameraFraming'

export function CameraFramingPanel({
  poseDetection,
  isCameraActive,
  selectedPose,
  mirrored = true,
}) {
  const result = useCameraFraming({
    subscribeLandmarks: poseDetection.subscribeLandmarks,
    enabled:
      isCameraActive &&
      poseDetection.modelStatus === 'ready',
    mirrored,
    framing: selectedPose?.framing || 'full-body',
  })

  const score = result?.score
  const ready = score != null && score >= 85

  const scoreColor = ready
    ? 'text-emerald-800'
    : 'text-amber-800'

  return (
    <section className="panel p-4 sm:p-5">

      <div className="flex items-center gap-2">
        <Camera className="h-5 w-5 text-primary" />
        <h3 className="text-sm font-semibold text-ink">
          Intelligent Camera Framing
        </h3>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-canvas p-4 text-center">
        <p className="text-xs text-muted">
          Framing Score
        </p>

        <p className={`mt-2 text-4xl font-bold ${scoreColor}`}>
          {score == null ? '--' : `${score}%`}
        </p>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-canvas">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              ready ? 'bg-emerald-400' : 'bg-sky-500'
            }`}
            style={{ width: `${score ?? 0}%` }}
          />
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {(result?.feedback || [
          isCameraActive
            ? 'Waiting for visible body landmarks...'
            : 'Start your camera to analyze framing.',
        ]).map((message) => (
          <div
            key={message}
            className="flex items-start gap-2 rounded-lg border border-line bg-canvas p-3 text-xs text-slate-700"
          >
            {ready ? (
              <CheckCircle className="h-4 w-4 shrink-0 text-emerald-800" />
            ) : (
              <Move className="h-4 w-4 shrink-0 text-primary" />
            )}

            <span>{message}</span>
          </div>
        ))}
      </div>

      {result?.metrics && (
        <div className="mt-4 space-y-2 text-xs text-muted">
          <div className="flex justify-between">
            <span>Rule of Thirds Alignment</span>
            <span className="text-primary">
              {result.metrics.compositionScore}%
            </span>
          </div>

          <div className="flex justify-between">
            <span>Subject Position</span>
            <span className="text-slate-700">
              {Math.round(result.metrics.centerX * 100)}%
            </span>
          </div>
        </div>
      )}

      <p className="mt-4 text-[11px] text-muted">
        Experimental landmark-based photography guidance.
        Camera frames remain on your device.
      </p>

    </section>
  )
}
