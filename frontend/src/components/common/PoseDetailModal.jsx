import { Bookmark, BookmarkCheck, Camera, Compass, X } from 'lucide-react'
import { PoseIllustration } from './PoseIllustration'

export function PoseDetailModal({
  pose,
  isSaved,
  onClose,
  onToggleSave,
  onUseInStudio,
}) {
  if (!pose) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pose-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#10121b] shadow-2xl shadow-black/70">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pose details"
          className="absolute top-4 right-4 z-10 rounded-lg border border-white/10 bg-black/50 p-2 text-zinc-300 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid md:grid-cols-5">
          <div className="flex flex-col items-center justify-center border-b border-white/10 bg-gradient-to-b from-zinc-950 to-zinc-900 p-6 md:col-span-2 md:border-r md:border-b-0">
            <PoseIllustration variant={pose.illustration} className="h-64 w-auto" />
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-zinc-200">
                {pose.category}
              </span>
              <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs text-violet-200">
                {pose.difficulty}
              </span>
              <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs text-sky-200">
                {pose.framing}
              </span>
            </div>
          </div>

          <div className="space-y-5 p-6 md:col-span-3">
            <div>
              <h2
                id="pose-modal-title"
                className="pr-8 text-2xl font-bold text-white"
              >
                {pose.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {pose.summary}
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold tracking-wider text-violet-300 uppercase">
                Step-by-Step Pose Instructions
              </h3>
              <ol className="space-y-2 text-sm text-zinc-200">
                {pose.instructions.map((step, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-xs font-semibold text-violet-300">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-sky-300 uppercase">
                <Compass className="h-4 w-4" />
                <span>Camera Positioning Notes</span>
              </div>
              <p className="text-xs font-medium text-zinc-300">
                Angle: {pose.cameraAngle}
              </p>
              <ul className="space-y-1 text-xs text-zinc-400">
                {pose.cameraTips.map((tip, index) => (
                  <li key={index}>• {tip}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onToggleSave(pose.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                  isSaved
                    ? 'border-sky-400/40 bg-sky-500/15 text-sky-200'
                    : 'border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10'
                }`}
              >
                {isSaved ? (
                  <BookmarkCheck className="h-4 w-4" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
                <span>{isSaved ? 'Saved' : 'Save Pose'}</span>
              </button>

              <button
                type="button"
                onClick={() => onUseInStudio(pose.id)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/40 transition hover:brightness-110"
              >
                <Camera className="h-4 w-4" />
                <span>Load Reference in AI Studio</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
