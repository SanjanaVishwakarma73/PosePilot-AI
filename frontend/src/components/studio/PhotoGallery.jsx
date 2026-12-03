import { Download, Eye, Image as ImageIcon, RotateCcw, Trash2, X } from 'lucide-react'
import { useState } from 'react'

function formatTimestamp(isoString) {
  try {
    return new Date(isoString).toLocaleString()
  } catch {
    return isoString
  }
}

export function PhotoGallery({
  photos,
  isCameraActive,
  persistLocally,
  storageError,
  onTogglePersistLocally,
  onClearPersistedGallery,
  onDownload,
  onDelete,
  onRetake,
}) {
  const [previewPhoto, setPreviewPhoto] = useState(null)

  return (
    <section className="mt-8 rounded-2xl border border-white/10 bg-zinc-900/60 p-6 backdrop-blur-xl">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/15 text-violet-300">
            <ImageIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-white">
                Captured Photos
              </h2>
              <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-200">
                {photos.length}
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Stored in local session memory by default. Never uploaded to any
              external server.
            </p>
          </div>
        </div>

        {/* Explicit Consent IndexedDB Persistence Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={persistLocally}
              onChange={(e) => onTogglePersistLocally(e.target.checked)}
              className="accent-violet-500"
            />
            <span>Save locally in browser (IndexedDB)</span>
          </label>

          {persistLocally && photos.length > 0 && (
            <button
              type="button"
              onClick={onClearPersistedGallery}
              className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20"
            >
              Clear Browser Storage
            </button>
          )}
        </div>
      </div>

      {storageError && (
        <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
          {storageError}
        </p>
      )}

      {photos.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-black/25 p-10 text-center">
          <ImageIcon className="mx-auto h-8 w-8 text-zinc-600" />
          <p className="mt-3 text-sm font-semibold text-zinc-200">
            No captured photographs yet
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Start the camera and raise your index finger for ~800ms or click
            Capture Photo to take a clean studio shot.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <article
              key={photo.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-black/35 transition hover:border-violet-400/35"
            >
              <div className="relative aspect-video bg-zinc-950">
                <img
                  src={photo.dataUrl}
                  alt={`Captured on ${formatTimestamp(photo.capturedAt)}`}
                  className="h-full w-full object-contain"
                />
                <span className="absolute top-2.5 left-2.5 rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-200 backdrop-blur-md">
                  {photo.source === 'gesture' ? 'Gesture Shot' : 'Manual Shot'}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPhoto(photo)}
                  aria-label="Open full-size photo preview"
                  className="absolute top-2.5 right-2.5 rounded-lg border border-white/15 bg-black/70 p-1.5 text-zinc-200 backdrop-blur-md transition hover:bg-white/15"
                >
                  <Eye className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-zinc-300">
                    {photo.width}×{photo.height}
                  </span>
                  <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-semibold uppercase text-sky-300">
                    {photo.format} · {photo.mirrored ? 'Mirrored' : 'Original'}
                  </span>
                </div>

                <p className="text-[11px] text-zinc-400">
                  {formatTimestamp(photo.capturedAt)}
                </p>

                {photo.poseAnalysis && (
                  <div className="flex items-center justify-between rounded-lg border border-violet-500/20 bg-violet-500/10 px-2.5 py-1.5 text-[11px]">
                    <span className="truncate text-violet-200">
                      {photo.poseAnalysis.referencePoseTitle || 'Reference Pose'}
                    </span>
                    {typeof photo.poseAnalysis.overallScore === 'number' && (
                      <span className="ml-2 shrink-0 font-mono font-semibold text-sky-300">
                        {photo.poseAnalysis.overallScore}/100
                      </span>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onDownload(photo, 'jpeg')}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:bg-white/10"
                  >
                    <Download className="h-3.5 w-3.5 text-sky-400" />
                    <span>JPEG</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDownload(photo, 'png')}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:bg-white/10"
                  >
                    <Download className="h-3.5 w-3.5 text-violet-400" />
                    <span>PNG</span>
                  </button>

                  <button
                    type="button"
                    disabled={!isCameraActive}
                    onClick={() => onRetake(photo.id)}
                    title={
                      isCameraActive
                        ? 'Delete this photo and retake'
                        : 'Start camera to retake'
                    }
                    className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                      isCameraActive
                        ? 'border-violet-400/30 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25'
                        : 'cursor-not-allowed border-white/10 bg-white/5 text-zinc-500'
                    }`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retake</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(photo.id)}
                    aria-label="Delete photo"
                    className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-zinc-400 transition hover:border-rose-400/35 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full-Size Photo Preview Modal */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Full-size photo preview"
        >
          <div className="relative max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#0d0f17] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs text-zinc-300">
              <span>
                {previewPhoto.width}×{previewPhoto.height} ·{' '}
                {formatTimestamp(previewPhoto.capturedAt)}
                {typeof previewPhoto.poseAnalysis?.overallScore === 'number'
                  ? ` · Match ${previewPhoto.poseAnalysis.overallScore}/100 (${previewPhoto.poseAnalysis.referencePoseTitle})`
                  : ''}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onDownload(previewPhoto, 'jpeg')}
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                >
                  Download JPEG
                </button>
                <button
                  type="button"
                  onClick={() => onDownload(previewPhoto, 'png')}
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                >
                  Download PNG
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPhoto(null)}
                  aria-label="Close full-size preview"
                  className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-zinc-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex max-h-[80vh] items-center justify-center bg-black p-4">
              <img
                src={previewPhoto.dataUrl}
                alt="Full-size capture preview"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
