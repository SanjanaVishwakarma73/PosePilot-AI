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
  within_tolerance: 'border-emerald-500/35 bg-pastel-mint text-emerald-800',
  needs_adjustment: 'border-amber-500/35 bg-pastel-yellow text-amber-800',
  uncertain: 'border-line bg-canvas text-muted',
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
    <div className="rounded-2xl border border-line bg-surface p-5">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between text-left"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <GitCompare className="h-4 w-4 text-primary" />
          <span>Pose Comparison</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[10px] text-muted">
            Live vs Target
          </span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-muted" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="mt-4 space-y-3">
          {breakdown && (
            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-lg border border-line bg-canvas p-2">
                <p className="text-muted">Angle</p>
                <p className="mt-0.5 font-mono font-semibold text-ink">
                  {breakdown.angleSimilarity ?? '—'}%
                </p>
              </div>
              <div className="rounded-lg border border-line bg-canvas p-2">
                <p className="text-muted">Cosine</p>
                <p className="mt-0.5 font-mono font-semibold text-primary">
                  {breakdown.cosineSimilarity ?? '—'}%
                </p>
              </div>
              <div className="rounded-lg border border-line bg-canvas p-2">
                <p className="text-muted">Euclidean</p>
                <p className="mt-0.5 font-mono font-semibold text-violet-800">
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
                  className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2"
                >
                  <span className="text-slate-700">
                    {JOINT_DISPLAY_NAMES[key] || key}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-muted">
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
            <p className="rounded-xl border border-dashed border-line bg-canvas p-3 text-xs text-muted">
              Start the camera with key joints visible to compare your angles
              against {selectedPose.title}.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
