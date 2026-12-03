import { ChevronDown, ChevronUp, GitCompare } from 'lucide-react'
import { useState } from 'react'

const JOINT_DISPLAY_NAMES = {
  leftElbow: 'Left Elbow',
  rightElbow: 'Right Elbow',
  leftShoulder: 'Left Shoulder',
  rightShoulder: 'Right Shoulder',
  leftHip: 'Left Hip',
  rightHip: 'Right Hip',
  leftKnee: 'Left Knee',
  rightKnee: 'Right Knee',
}

const STATUS_BADGE = {
  within_tolerance: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  needs_adjustment: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  uncertain: 'border-zinc-700 bg-zinc-800 text-zinc-400',
}

export function PoseComparison({ selectedPose, comparison, scoreResult }) {
  const [expanded, setExpanded] = useState(false)

  if (!selectedPose) {
    return null
  }

  const jointEntries = comparison?.jointComparisons
    ? Object.entries(comparison.jointComparisons)
    : []

  const breakdown = scoreResult?.similarityBreakdown

  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 backdrop-blur-xl">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between text-left"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <GitCompare className="h-4 w-4 text-sky-400" />
          <span>Pose Comparison</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-zinc-400">
            Live vs Target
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
          {breakdown && (
            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-lg border border-white/5 bg-black/25 p-2">
                <p className="text-zinc-500">Angle</p>
                <p className="mt-0.5 font-mono font-semibold text-white">
                  {breakdown.angleSimilarity ?? '—'}%
                </p>
              </div>
              <div className="rounded-lg border border-white/5 bg-black/25 p-2">
                <p className="text-zinc-500">Cosine</p>
                <p className="mt-0.5 font-mono font-semibold text-sky-300">
                  {breakdown.cosineSimilarity ?? '—'}%
                </p>
              </div>
              <div className="rounded-lg border border-white/5 bg-black/25 p-2">
                <p className="text-zinc-500">Euclidean</p>
                <p className="mt-0.5 font-mono font-semibold text-violet-300">
                  {breakdown.euclideanScore ?? '—'}%
                </p>
              </div>
            </div>
          )}

          {jointEntries.length > 0 ? (
            <div className="space-y-1.5 text-xs">
              {jointEntries.map(([key, item]) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-lg border border-white/5 bg-black/25 px-3 py-2"
                >
                  <span className="text-zinc-300">
                    {JOINT_DISPLAY_NAMES[key] || key}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-zinc-400">
                      {item.actual !== null ? `${item.actual}°` : '—'} /{' '}
                      {item.target}°
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                        STATUS_BADGE[item.status] || STATUS_BADGE.uncertain
                      }`}
                    >
                      {item.status === 'within_tolerance'
                        ? 'OK'
                        : item.status === 'needs_adjustment'
                          ? `${item.diff > 0 ? '+' : ''}${item.diff}°`
                          : 'N/A'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-white/10 bg-black/25 p-3 text-xs text-zinc-400">
              Start the camera with key joints visible to compare your angles
              against {selectedPose.title}.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
