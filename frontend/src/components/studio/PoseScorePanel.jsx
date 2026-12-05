import { AlertTriangle, Award, CheckCircle2, Info } from 'lucide-react'
import { Link } from 'react-router-dom'

function getScoreStrokeClass(score) {
  if (score === null || score === undefined) return 'stroke-zinc-700'
  if (score >= 90) return 'stroke-emerald-400'
  if (score >= 75) return 'stroke-sky-400'
  if (score >= 50) return 'stroke-violet-400'
  return 'stroke-amber-400'
}

function getScoreBadgeClass(score) {
  if (score === null || score === undefined) {
    return 'border-line bg-canvas text-slate-700'
  }
  if (score >= 90) return 'border-emerald-500/35 bg-pastel-mint text-emerald-800'
  if (score >= 75) return 'border-sky-500/35 bg-pastel-blue text-primary'
  if (score >= 50) return 'border-violet-500/35 bg-pastel-lavender text-violet-800'
  return 'border-amber-500/35 bg-pastel-yellow text-amber-800'
}

function ComponentBar({ label, weightLabel, value }) {
  const safeVal = typeof value === 'number' ? Math.max(0, Math.min(100, value)) : null
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-muted">
          {label} <span className="text-muted">({weightLabel})</span>
        </span>
        <span className="font-mono font-medium text-slate-700">
          {safeVal !== null ? `${safeVal}%` : '—'}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-sky-400 transition-all duration-300"
          style={{ width: `${safeVal ?? 0}%` }}
        />
      </div>
    </div>
  )
}

export function PoseScorePanel({
  selectedPose,
  poseAnalysis,
  poseDetection,
}) {
  const { scoreResult, feedback, analysisTimeMs } = poseAnalysis
  const { visibleCount, avgVisibility } = poseDetection

  const isReadyScore = scoreResult?.status === 'ready'
  const overallScore = isReadyScore ? scoreResult.overallScore : null
  const radius = 38
  const circumference = 2 * Math.PI * radius
  const dashOffset =
    overallScore !== null
      ? circumference - (overallScore / 100) * circumference
      : circumference

  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Award className="h-4 w-4 text-violet-800" />
          <span>Pose Match Score</span>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getScoreBadgeClass(
            overallScore,
          )}`}
        >
          {scoreResult?.label || 'Not Analyzed'}
        </span>
      </div>

      {/* Circular Score Indicator + Reference Summary */}
      <div className="mt-4 flex items-center gap-4 rounded-xl border border-line bg-canvas p-4">
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
          <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="7"
            />
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={`transition-all duration-300 ${getScoreStrokeClass(
                overallScore,
              )}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tracking-tight text-ink">
              {overallScore !== null ? overallScore : '—'}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-muted">
              {overallScore !== null ? '/ 100' : 'N/A'}
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1.5 text-xs">
          <p className="text-[11px] text-muted">Reference Pose</p>
          {selectedPose ? (
            <>
              <p className="truncate font-semibold text-ink">
                {selectedPose.title}
              </p>
              <p className="text-[11px] text-violet-800">
                {selectedPose.category}
                {scoreResult?.similarityBreakdown?.mirroredMatch
                  ? ' · Mirrored Match'
                  : ''}
              </p>
            </>
          ) : (
            <p className="text-xs text-muted">
              None selected —{' '}
              <Link to="/explore" className="text-primary hover:underline">
                choose a pose
              </Link>
            </p>
          )}

          <p className="text-[11px] text-muted">
            Visibility: <span className="text-slate-700">{visibleCount}/33</span>
            {visibleCount > 0 ? ` (${Math.round(avgVisibility * 100)}%)` : ''}
            {analysisTimeMs > 0 ? ` · ${analysisTimeMs} ms` : ''}
          </p>
        </div>
      </div>

      {/* Insufficient Visibility / No Reference / Offline Notice */}
      {scoreResult?.status === 'insufficient_visibility' && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-pastel-yellow p-3 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" />
          <span>
            Insufficient landmark visibility for this pose (missing:{' '}
            {scoreResult.missingRegions?.join(', ')}).
          </span>
        </div>
      )}

      {scoreResult?.status === 'no_reference' && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-sky-500/25 bg-pastel-blue p-3 text-xs text-primary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>
            Showing live framing & stability only. Select a reference pose to
            calculate a pose match score.
          </span>
        </div>
      )}

      {/* Weighted Sub-Scores */}
      <div className="mt-4 space-y-2.5">
        <ComponentBar
          label="Joint Angle Similarity"
          weightLabel="40%"
          value={scoreResult?.components?.jointAngle ?? null}
        />
        <ComponentBar
          label="Body Alignment"
          weightLabel="30%"
          value={scoreResult?.components?.bodyAlignment ?? null}
        />
        <ComponentBar
          label="Camera Framing"
          weightLabel="20%"
          value={scoreResult?.components?.framing ?? null}
        />
        <ComponentBar
          label="Pose Stability"
          weightLabel="10%"
          value={scoreResult?.components?.stability ?? null}
        />
      </div>

      {/* Prioritized Corrective Instructions */}
      <div className="mt-4 space-y-2 border-t border-line pt-4">
        <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
          Corrective Guidance
        </p>
        <ul className="space-y-1.5">
          {feedback.slice(0, 3).map((item) => {
            const toneClass =
              item.tone === 'positive'
                ? 'border-emerald-500/25 bg-pastel-mint text-emerald-800'
                : item.tone === 'warning'
                  ? 'border-amber-500/25 bg-pastel-yellow text-amber-800'
                  : item.tone === 'info'
                    ? 'border-sky-500/25 bg-pastel-blue text-primary'
                    : 'border-line bg-canvas text-slate-700'
            const Icon =
              item.tone === 'positive'
                ? CheckCircle2
                : item.tone === 'warning'
                  ? AlertTriangle
                  : Info

            return (
              <li
                key={item.id}
                className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${toneClass}`}
              >
                <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{item.message}</span>
              </li>
            )
          })}
        </ul>
      </div>

      <p className="mt-3 text-[10px] leading-relaxed text-muted">
        Reference pose match only — an experimental photography guide, not a
        beauty, health, or fitness assessment.
      </p>
    </div>
  )
}
