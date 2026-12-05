import { Bookmark, BookmarkCheck, Camera, ChevronRight } from 'lucide-react'
import { PoseIllustration } from './PoseIllustration'

const DIFFICULTY_STYLES = {
  Beginner: 'border-emerald-500/30 bg-pastel-mint text-emerald-800',
  Intermediate: 'border-sky-500/30 bg-pastel-blue text-primary',
  Advanced: 'border-violet-500/30 bg-pastel-lavender text-violet-800',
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
    <article className="group flex flex-col overflow-hidden panel transition duration-300 hover:border-violet-400/40 hover:bg-surface hover:shadow-xl hover:shadow-slate-900/10">
      <div data-category={pose.category} className="category-tile relative flex h-56 items-center justify-center border-b border-line p-4">
        <PoseIllustration
          variant={pose.illustration}
          className="h-full w-auto transition-transform duration-300 group-hover:scale-105"
        />

        <div className="absolute top-3 right-14 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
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
          className={`absolute top-3 right-3 rounded-lg border p-2  transition ${
            isSaved
              ? 'border-sky-400/40 bg-pastel-blue text-primary'
              : 'border-line bg-canvas text-slate-700 hover:border-line hover:text-ink'
          }`}
        >
          {isSaved ? (
            <BookmarkCheck className="h-4 w-4" />
          ) : (
            <Bookmark className="h-4 w-4" />
          )}
        </button>

        <span className="absolute right-3 bottom-3 rounded-md border border-line bg-canvas px-2 py-0.5 text-[11px] text-muted">
          {pose.framing}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          <div>
            <h3 className="text-base font-semibold text-ink group-hover:text-violet-800 transition">
              {pose.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {pose.summary}
            </p>
          </div>

          <div className="space-y-1.5 rounded-xl border border-line bg-canvas p-3">
            <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
              Key Pose Instructions
            </p>
            <ul className="space-y-1 text-xs text-slate-700">
              {pose.instructions.slice(0, 2).map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-pastel-lavender text-[10px] font-semibold text-violet-800">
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
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-line bg-canvas px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-line hover:bg-canvas hover:text-ink"
          >
            <span>Instructions</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onSelectForStudio(pose.id)}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              isSelected
                ? 'border border-sky-400/40 bg-pastel-blue text-primary'
                : 'bg-primary text-white hover:bg-primary-hover'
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
