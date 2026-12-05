import { useEffect, useRef } from 'react'
import { Bookmark, BookmarkCheck, Camera, Compass, X } from 'lucide-react'
import { PoseIllustration } from './PoseIllustration'

export function PoseDetailModal({
  pose,
  isSaved,
  onClose,
  onToggleSave,
  onUseInStudio,
}) {
  const dialogRef = useRef(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (pose && !dialog.open) dialog.showModal()
    if (!pose && dialog.open) dialog.close()
  }, [pose])

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed inset-0 m-auto max-h-[min(90dvh,48rem)] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-2xl bg-surface text-ink shadow-2xl backdrop:bg-slate-950/55"
      aria-labelledby={pose ? 'pose-modal-title' : undefined}
    >
      {pose && (
        <div className="relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pose details"
            className="absolute top-4 right-4 z-10 rounded-lg border border-line bg-canvas p-2 text-slate-700 transition hover:bg-canvas hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="grid md:grid-cols-5">
            <div className="flex flex-col items-center justify-center border-b border-line bg-gradient-to-b from-canvas to-pastel-lavender p-6 md:col-span-2 md:border-r md:border-b-0">
              <PoseIllustration variant={pose.illustration} className="h-64 w-auto" />
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <span className="rounded-full border border-line bg-canvas px-3 py-1 text-xs text-slate-700">
                  {pose.category}
                </span>
                <span className="rounded-full border border-violet-400/30 bg-pastel-lavender px-3 py-1 text-xs text-violet-800">
                  {pose.difficulty}
                </span>
                <span className="rounded-full border border-sky-400/30 bg-pastel-blue px-3 py-1 text-xs text-primary">
                  {pose.framing}
                </span>
              </div>
            </div>

            <div className="space-y-5 p-6 md:col-span-3">
              <div>
                <h2
                  id="pose-modal-title"
                  className="pr-8 text-2xl font-bold text-ink"
                >
                  {pose.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {pose.summary}
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold tracking-wider text-violet-800 uppercase">
                  Step-by-Step Pose Instructions
                </h3>
                <ol className="space-y-2 text-sm text-slate-700">
                  {pose.instructions.map((step, index) => (
                    <li key={index} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pastel-lavender text-xs font-semibold text-violet-800">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-sky-500/20 bg-pastel-blue p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
                  <Compass className="h-4 w-4" />
                  <span>Camera Positioning Notes</span>
                </div>
                <p className="text-xs font-medium text-slate-700">
                  Angle: {pose.cameraAngle}
                </p>
                <ul className="space-y-1 text-xs text-muted">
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
                      ? 'border-sky-400/40 bg-pastel-blue text-primary'
                      : 'border-line bg-canvas text-slate-700 hover:bg-canvas'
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
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-primary-hover"
                >
                  <Camera className="h-4 w-4" />
                  <span>Load Reference in AI Studio</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
