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
    <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/70 backdrop-blur-md transition duration-200 hover:border-violet-400/45">
      <div>
        <div className="relative flex h-44 items-center justify-center border-b border-white/10 bg-gradient-to-b from-zinc-950 to-zinc-900 p-3">
          <PoseIllustration variant={pose.illustration} className="h-full w-auto" />

          <span className="absolute top-2.5 left-2.5 rounded-full border border-violet-400/35 bg-violet-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-violet-100 backdrop-blur-md">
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
            className={`absolute top-2.5 right-2.5 rounded-lg border p-1.5 backdrop-blur-md transition ${
              isSaved
                ? 'border-sky-400/45 bg-sky-500/20 text-sky-200'
                : 'border-white/10 bg-black/50 text-zinc-300 hover:text-white'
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
              className={`rounded-md border p-1 backdrop-blur-md transition ${
                isLiked
                  ? 'border-emerald-400/50 bg-emerald-500/25 text-emerald-200'
                  : 'border-white/10 bg-black/55 text-zinc-400 hover:text-white'
              }`}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onToggleDislike(pose.id)}
              aria-label={`Dislike ${pose.title}`}
              aria-pressed={isDisliked}
              className={`rounded-md border p-1 backdrop-blur-md transition ${
                isDisliked
                  ? 'border-rose-400/50 bg-rose-500/25 text-rose-200'
                  : 'border-white/10 bg-black/55 text-zinc-400 hover:text-white'
              }`}
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-2.5 p-4">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              {pose.category}
            </span>
            <span className="rounded-full border border-sky-500/25 bg-sky-500/10 px-2 py-0.5 text-sky-300">
              {pose.difficulty}
            </span>
            <span className="text-zinc-500">{pose.framing}</span>
          </div>

          <h3 className="text-sm font-semibold text-white">{pose.title}</h3>

          <p className="flex items-start gap-1.5 rounded-lg border border-white/5 bg-black/25 px-2.5 py-2 text-[11px] leading-relaxed text-zinc-300">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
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
              ? 'border border-sky-400/45 bg-sky-500/20 text-sky-100'
              : 'bg-gradient-to-r from-violet-600 to-sky-500 text-white hover:brightness-110'
          }`}
        >
          <Camera className="h-3.5 w-3.5" />
          <span>{isSelected ? 'Active in Studio' : 'Try This Pose'}</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(pose.id)}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
        >
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </div>
    </article>
  )
}
