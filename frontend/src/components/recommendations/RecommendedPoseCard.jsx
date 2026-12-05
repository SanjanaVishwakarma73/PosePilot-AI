import {
  Bookmark,
  BookmarkCheck,
  Camera,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { PoseIllustration } from '../common/PoseIllustration'

export function RecommendedPoseCard({
  item,
  isSaved,
  isSelected,
  isLiked,
  isDisliked,
  onTryPose,
  onToggleSave,
  onToggleLike,
  onToggleDislike,
}) {
  const { pose, recommendationScore, primaryReason } = item

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface transition duration-200 hover:border-violet-400/45">
      <div>
        <div data-category={pose.category} className="category-tile relative flex h-44 items-center justify-center border-b border-line p-3">
          <PoseIllustration variant={pose.illustration} className="h-full w-auto" />

          <span className="absolute top-2.5 left-2.5 rounded-full border border-violet-400/35 bg-pastel-lavender px-2.5 py-0.5 text-[11px] font-semibold text-violet-800">
            {recommendationScore}% Match
          </span>

          <button
            type="button"
            onClick={() => onToggleSave(pose.id)}
            aria-label={
              isSaved
                ? `Remove ${pose.title} from favorites`
                : `Save ${pose.title} to favorites`
            }
            className={`absolute top-2.5 right-2.5 rounded-lg border p-1.5  transition ${
              isSaved
                ? 'border-sky-400/45 bg-pastel-blue text-primary'
                : 'border-line bg-canvas text-slate-700 hover:text-ink'
            }`}
          >
            {isSaved ? (
              <BookmarkCheck className="h-4 w-4" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </button>

          <div className="absolute right-2.5 bottom-2.5 flex gap-1">
            <button
              type="button"
              onClick={() => onToggleLike(pose.id)}
              aria-label={`Like ${pose.title}`}
              aria-pressed={isLiked}
              className={`rounded-md border p-1  transition ${
                isLiked
                  ? 'border-emerald-400/50 bg-pastel-mint text-emerald-800'
                  : 'border-line bg-canvas text-muted hover:text-ink'
              }`}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onToggleDislike(pose.id)}
              aria-label={`Dislike ${pose.title}`}
              aria-pressed={isDisliked}
              className={`rounded-md border p-1  transition ${
                isDisliked
                  ? 'border-rose-400/50 bg-rose-100 text-rose-800'
                  : 'border-line bg-canvas text-muted hover:text-ink'
              }`}
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-2.5 p-4">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded-full border border-line bg-canvas px-2 py-0.5 text-slate-700">
              {pose.category}
            </span>
            <span className="rounded-full border border-sky-500/25 bg-pastel-blue px-2 py-0.5 text-primary">
              {pose.difficulty}
            </span>
            <span className="text-muted">{pose.framing}</span>
          </div>

          <h3 className="text-sm font-semibold text-ink">{pose.title}</h3>

          <p className="flex items-start gap-1.5 rounded-lg border border-line bg-canvas px-2.5 py-2 text-[11px] leading-relaxed text-slate-700">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>{primaryReason}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 pb-4">
        <button
          type="button"
          onClick={() => onTryPose(pose.id)}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
            isSelected
              ? 'border border-sky-400/45 bg-pastel-blue text-primary'
              : 'bg-primary text-white hover:bg-primary-hover'
          }`}
        >
          <Camera className="h-3.5 w-3.5" />
          <span>{isSelected ? 'Active in Studio' : 'Try This Pose'}</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(pose.id)}
          className="rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-canvas"
        >
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </div>
    </article>
  )
}
