import { Hand, X } from 'lucide-react'

export function CountdownOverlay({
  isActive,
  secondsRemaining,
  shutterFlash,
  onCancel,
}) {
  return (
    <>
      {/* Brief Shutter Flash Animation */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 bg-white transition-opacity duration-200 ${
          shutterFlash ? 'opacity-80' : 'opacity-0'
        }`}
      />

      {/* Live Countdown Display */}
      {isActive && secondsRemaining > 0 && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/25 backdrop-blur-[1px]">
          <div
            key={secondsRemaining}
            className="flex h-28 w-28 animate-bounce items-center justify-center rounded-full border-2 border-violet-400/70 bg-zinc-950/85 text-6xl font-extrabold text-white shadow-2xl shadow-violet-950/70 ring-4 ring-sky-400/25 sm:h-32 sm:w-32 sm:text-7xl"
          >
            {secondsRemaining}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/15 bg-black/75 px-4 py-1.5 text-xs text-zinc-200 backdrop-blur-md">
            <Hand className="h-3.5 w-3.5 text-sky-400" />
            <span>Strike your pose! Show Open Palm or click Cancel to stop.</span>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-500/25 px-4 py-1.5 text-xs font-semibold text-rose-100 backdrop-blur-md transition hover:bg-rose-500/40"
          >
            <X className="h-3.5 w-3.5" />
            <span>Cancel Countdown</span>
          </button>
        </div>
      )}
    </>
  )
}
