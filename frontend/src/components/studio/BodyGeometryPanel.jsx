import { ChevronDown, ChevronUp, Compass } from 'lucide-react'
import { useState } from 'react'

function formatAngle(value) {
  return value === null || value === undefined ? '—' : `${value}°`
}

export function BodyGeometryPanel({ geometry, isLive }) {
  const [expanded, setExpanded] = useState(false)

  const angles = geometry?.angles
  const alignment = geometry?.alignment

  const angleRows = [
    { label: 'Left Elbow', value: angles?.leftElbow },
    { label: 'Right Elbow', value: angles?.rightElbow },
    { label: 'Left Shoulder', value: angles?.leftShoulder },
    { label: 'Right Shoulder', value: angles?.rightShoulder },
    { label: 'Left Hip', value: angles?.leftHip },
    { label: 'Right Hip', value: angles?.rightHip },
    { label: 'Left Knee', value: angles?.leftKnee },
    { label: 'Right Knee', value: angles?.rightKnee },
  ]

  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 backdrop-blur-xl">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between text-left"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Compass className="h-4 w-4 text-violet-400" />
          <span>Body Geometry</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-zinc-400">
            Est. 2D Angles
          </span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-zinc-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-zinc-400" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="mt-4 space-y-3">
          <p className="text-[11px] leading-relaxed text-zinc-500">
            Estimated 2D image-plane joint angles for photography framing
            reference only (not a medical measurement).
          </p>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {angleRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2"
              >
                <span className="text-zinc-400">{row.label}</span>
                <span className="font-mono font-semibold text-zinc-200">
                  {isLive ? formatAngle(row.value) : '—'}
                </span>
              </div>
            ))}
          </div>

          <dl className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2">
              <dt className="text-zinc-400">Shoulder Tilt</dt>
              <dd className="font-mono text-sky-300">
                {isLive ? formatAngle(alignment?.shoulderTiltDegrees) : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2">
              <dt className="text-zinc-400">Hip Tilt</dt>
              <dd className="font-mono text-sky-300">
                {isLive ? formatAngle(alignment?.hipTiltDegrees) : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2">
              <dt className="text-zinc-400">Torso Inclination</dt>
              <dd className="font-mono text-violet-300">
                {isLive ? formatAngle(alignment?.torsoInclinationDegrees) : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2">
              <dt className="text-zinc-400">Relative Symmetry</dt>
              <dd className="font-mono text-zinc-200">
                {isLive && geometry?.symmetryScore !== null && geometry?.symmetryScore !== undefined
                  ? `${geometry.symmetryScore}%`
                  : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2">
              <dt className="text-zinc-400">Body Center (x, y)</dt>
              <dd className="font-mono text-zinc-300">
                {isLive && geometry?.center
                  ? `${geometry.center.x.toFixed(2)}, ${geometry.center.y.toFixed(2)}`
                  : '—'}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  )
}
