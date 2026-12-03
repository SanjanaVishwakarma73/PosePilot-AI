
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
    ? 'text-emerald-400'
    : 'text-amber-400'

  return (
    <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 backdrop-blur-xl">

      <div className="flex items-center gap-2">
        <Camera className="h-5 w-5 text-sky-400" />
        <h3 className="text-sm font-semibold text-white">
          Intelligent Camera Framing
        </h3>
      </div>

      <div className="mt-4 rounded-xl border border-white/5 bg-black/30 p-4 text-center">
        <p className="text-xs text-zinc-400">
          Framing Score
        </p>

        <p className={`mt-2 text-4xl font-bold ${scoreColor}`}>
          {score == null ? '--' : `${score}%`}
        </p>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800">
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
            className="flex items-start gap-2 rounded-lg border border-white/5 bg-black/20 p-3 text-xs text-zinc-300"
          >
            {ready ? (
              <CheckCircle className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <Move className="h-4 w-4 shrink-0 text-sky-400" />
            )}

            <span>{message}</span>
          </div>
        ))}
      </div>

      {result?.metrics && (
        <div className="mt-4 space-y-2 text-xs text-zinc-400">
          <div className="flex justify-between">
            <span>Rule of Thirds Alignment</span>
            <span className="text-sky-300">
              {result.metrics.compositionScore}%
            </span>
          </div>

          <div className="flex justify-between">
            <span>Subject Position</span>
            <span className="text-zinc-200">
              {Math.round(result.metrics.centerX * 100)}%
            </span>
          </div>
        </div>
      )}

      <p className="mt-4 text-[11px] text-zinc-500">
        Experimental landmark-based photography guidance.
        Camera frames remain on your device.
      </p>

    </section>
  )
}
