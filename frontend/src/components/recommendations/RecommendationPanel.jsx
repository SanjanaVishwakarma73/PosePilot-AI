import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { usePoseLibrary } from '../../hooks/usePoseLibrary'
import { useUserPreferences } from '../../hooks/useUserPreferences'
import { PhotographyPreferences } from './PhotographyPreferences'
import { RecommendedPoseCard } from './RecommendedPoseCard'

function formatContextLabel(cameraContext) {
  if (!cameraContext?.cameraActive || !cameraContext?.hasPerson) {
    return 'Preference & History Mode (Camera Inactive)'
  }
  if (cameraContext.fullBodyVisible) {
    return `Live Context: Full-Body (${cameraContext.inferredPoseType})`
  }
  if (cameraContext.upperBodyVisible) {
    return 'Live Context: Upper-Body Framing'
  }
  return 'Live Camera Context Active'
}

export function RecommendationPanel({
  recommendationResult,
  onTryPose,
  defaultShowPreferences = false,
  title = 'AI Recommended Poses',
  subtitle = 'Context-aware recommendations ranked from live camera framing, photography preferences, and saved pose history.',
}) {
  const [showPreferences, setShowPreferences] = useState(defaultShowPreferences)
  const { selectedPoseId, toggleSavePose, isPoseSaved } = usePoseLibrary()
  const { interactionHistory, toggleLikePose, toggleDislikePose } =
    useUserPreferences()

  const {
    recommendations = [],
    alternatives = [],
    cameraContext,
    processingTimeMs = 0,
  } = recommendationResult || {}

  const likedSet = new Set(interactionHistory?.likedPoseIds || [])
  const dislikedSet = new Set(interactionHistory?.dislikedPoseIds || [])

  return (
    <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-6 backdrop-blur-xl">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-violet-400" />
              <h2>{title}</h2>
            </div>
            <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-200">
              {formatContextLabel(cameraContext)}
            </span>
            {processingTimeMs > 0 && (
              <span className="font-mono text-[11px] text-zinc-500">
                {processingTimeMs} ms
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-400">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowPreferences((prev) => !prev)}
          aria-expanded={showPreferences}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10 sm:self-auto"
        >
          <span>{showPreferences ? 'Hide Preferences' : 'Customize Preferences'}</span>
          {showPreferences ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {showPreferences && (
        <div className="mt-5">
          <PhotographyPreferences />
        </div>
      )}

      {recommendations.length > 0 ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {recommendations.map((item) => (
            <RecommendedPoseCard
              key={item.pose.id}
              item={item}
              isSaved={isPoseSaved(item.pose.id)}
              isSelected={selectedPoseId === item.pose.id}
              isLiked={likedSet.has(item.pose.id)}
              isDisliked={dislikedSet.has(item.pose.id)}
              onTryPose={onTryPose}
              onToggleSave={toggleSavePose}
              onToggleLike={toggleLikePose}
              onToggleDislike={toggleDislikePose}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-dashed border-white/15 bg-black/25 p-8 text-center">
          <p className="text-sm font-semibold text-zinc-200">
            No framing-compatible recommendations found
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Step back so your full body is visible or adjust your photography
            preferences above.
          </p>
        </div>
      )}

      {alternatives.length > 0 && (
        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="mb-3 text-xs font-medium text-zinc-400">
            Additional full-body poses (step back so your feet fit in frame):
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {alternatives.map((item) => (
              <RecommendedPoseCard
                key={item.pose.id}
                item={item}
                isSaved={isPoseSaved(item.pose.id)}
                isSelected={selectedPoseId === item.pose.id}
                isLiked={likedSet.has(item.pose.id)}
                isDisliked={dislikedSet.has(item.pose.id)}
                onTryPose={onTryPose}
                onToggleSave={toggleSavePose}
                onToggleLike={toggleLikePose}
                onToggleDislike={toggleDislikePose}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
