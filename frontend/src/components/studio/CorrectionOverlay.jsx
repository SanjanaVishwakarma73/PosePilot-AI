import { Move, Sparkles } from 'lucide-react'

export function CorrectionOverlay({
  isCameraActive,
  skeletonOverlay,
  hasReferencePose,
  showReferenceSkeleton,
  onToggleReferenceSkeleton,
  showDirectionArrows,
  onToggleDirectionArrows,
}) {
  if (!isCameraActive || !skeletonOverlay) {
    return null
  }

  return (
    <div className="pointer-events-auto absolute right-4 bottom-4 left-4 z-15 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/65 px-3 py-2 text-[11px] backdrop-blur-md">
      <div className="flex flex-wrap items-center gap-3 text-zinc-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Matched
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          Adjust
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-sky-400" />
          Neutral
        </span>
        {hasReferencePose && showReferenceSkeleton && (
          <span className="inline-flex items-center gap-1.5 text-violet-200">
            <span className="h-0.5 w-3 border-t-2 border-dashed border-violet-300" />
            Reference Guide
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {hasReferencePose && (
          <button
            type="button"
            onClick={onToggleReferenceSkeleton}
            aria-pressed={showReferenceSkeleton}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-medium transition ${
              showReferenceSkeleton
                ? 'border-violet-400/50 bg-violet-500/20 text-violet-200'
                : 'border-white/10 bg-white/5 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            <span>Ref Skeleton</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleDirectionArrows}
          aria-pressed={showDirectionArrows}
          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-medium transition ${
            showDirectionArrows
              ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
              : 'border-white/10 bg-white/5 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Move className="h-3 w-3" />
          <span>Arrows</span>
        </button>
      </div>
    </div>
  )
}
