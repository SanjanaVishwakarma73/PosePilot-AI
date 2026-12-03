import { Bookmark, BookmarkCheck, Camera, ChevronRight } from 'lucide-react'
import { PoseIllustration } from './PoseIllustration'

const DIFFICULTY_STYLES = {
  Beginner: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Intermediate: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  Advanced: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
}

export function PoseCard({
  pose,
  isSaved,
  isSelected,
  onToggleSave,
  onSelectForStudio,
  onInspect,
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/60 backdrop-blur-md transition duration-300 hover:border-violet-400/40 hover:bg-zinc-900/80 hover:shadow-xl hover:shadow-violet-950/30">
      <div className="relative flex h-56 items-center justify-center border-b border-white/10 bg-gradient-to-b from-zinc-950 to-zinc-900/90 p-4">
        <PoseIllustration
          variant={pose.illustration}
          className="h-full w-auto transition-transform duration-300 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-white/15 bg-black/50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-200 backdrop-blur-md">
            {pose.category}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
              DIFFICULTY_STYLES[pose.difficulty] || DIFFICULTY_STYLES.Beginner
            }`}
          >
            {pose.difficulty}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(pose.id)}
          aria-label={isSaved ? `Remove ${pose.title} from saved poses` : `Save ${pose.title}`}
          className={`absolute top-3 right-3 rounded-lg border p-2 backdrop-blur-md transition ${
            isSaved
              ? 'border-sky-400/40 bg-sky-500/20 text-sky-300'
              : 'border-white/10 bg-black/45 text-zinc-300 hover:border-white/25 hover:text-white'
          }`}
        >
          {isSaved ? (
            <BookmarkCheck className="h-4 w-4" />
          ) : (
            <Bookmark className="h-4 w-4" />
          )}
        </button>

        <span className="absolute right-3 bottom-3 rounded-md border border-white/10 bg-black/50 px-2 py-0.5 text-[11px] text-zinc-400">
          {pose.framing}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          <div>
            <h3 className="text-base font-semibold text-white group-hover:text-violet-200 transition">
              {pose.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              {pose.summary}
            </p>
          </div>

          <div className="space-y-1.5 rounded-xl border border-white/5 bg-black/25 p-3">
            <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Key Pose Instructions
            </p>
            <ul className="space-y-1 text-xs text-zinc-300">
              {pose.instructions.slice(0, 2).map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-[10px] font-semibold text-violet-300">
                    {idx + 1}
                  </span>
                  <span className="line-clamp-2">{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => onInspect(pose)}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
          >
            <span>Instructions</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onSelectForStudio(pose.id)}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              isSelected
                ? 'border border-sky-400/40 bg-sky-500/20 text-sky-200'
                : 'bg-gradient-to-r from-violet-600 to-sky-500 text-white hover:brightness-110'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>{isSelected ? 'Selected' : 'Use in Studio'}</span>
          </button>
        </div>
      </div>
    </article>
  )
}
