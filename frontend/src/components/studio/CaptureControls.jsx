import { Camera, Timer, Volume2, VolumeX, X } from 'lucide-react'
import { COUNTDOWN_OPTIONS } from '../../hooks/useCountdown'

export function CaptureControls({
  isCameraActive,
  isCountdownActive,
  countdownDuration,
  onChangeCountdownDuration,
  manualMode,
  onChangeManualMode,
  soundEnabled,
  onToggleSound,
  captureFormat,
  onChangeFormat,
  saveMirrored,
  onToggleSaveMirrored,
  captureError,
  onManualCapture,
  onCancelCountdown,
}) {
  return (
    <div className="panel p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Camera className="h-4 w-4 text-primary" />
          <span>Capture Controls</span>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
            soundEnabled
              ? 'border-sky-400/40 bg-pastel-blue text-primary'
              : 'border-line bg-canvas text-muted hover:text-slate-700'
          }`}
        >
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" />
          )}
          <span>Sound: {soundEnabled ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Primary Manual Capture & Cancel Buttons */}
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={!isCameraActive || isCountdownActive}
          onClick={onManualCapture}
          className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            !isCameraActive || isCountdownActive
              ? 'cursor-not-allowed border border-line bg-canvas text-muted'
              : 'bg-primary text-white shadow-lg shadow-slate-900/10 hover:bg-primary-hover'
          }`}
        >
          <Camera className="h-4 w-4" />
          <span>
            {manualMode === 'timer'
              ? `Capture Photo (${countdownDuration}s Timer)`
              : 'Capture Photo Now'}
          </span>
        </button>

        {isCountdownActive && (
          <button
            type="button"
            onClick={onCancelCountdown}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-100 px-4 py-2.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
            <span>Cancel Countdown</span>
          </button>
        )}
      </div>

      {/* Settings Grid */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {/* Countdown Duration Selector */}
        <div className="rounded-xl border border-line bg-canvas p-3">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-muted">
            <Timer className="h-3.5 w-3.5 text-violet-800" />
            <span>Countdown Timer</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {COUNTDOWN_OPTIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onChangeCountdownDuration(sec)}
                className={`rounded-lg py-1 text-xs font-semibold transition ${
                  countdownDuration === sec
                    ? 'bg-pastel-lavender text-violet-800 ring-1 ring-violet-400/45'
                    : 'bg-canvas text-muted hover:text-slate-700'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>

        {/* Manual Trigger Mode */}
        <div className="rounded-xl border border-line bg-canvas p-3">
          <p className="mb-2 text-[11px] font-medium text-muted">
            Manual Button Mode
          </p>
          <div className="grid grid-cols-2 gap-1">
            {[
              { id: 'immediate', label: 'Immediate' },
              { id: 'timer', label: 'Use Timer' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeManualMode(mode.id)}
                className={`rounded-lg py-1 text-xs font-semibold transition ${
                  manualMode === mode.id
                    ? 'bg-pastel-blue text-primary ring-1 ring-sky-400/45'
                    : 'bg-canvas text-muted hover:text-slate-700'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Saved Orientation */}
        <div className="rounded-xl border border-line bg-canvas p-3">
          <p className="mb-2 text-[11px] font-medium text-muted">
            Saved Orientation
          </p>
          <div className="grid grid-cols-2 gap-1">
            {[
              { value: true, label: 'Mirrored' },
              { value: false, label: 'Original' },
            ].map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => onToggleSaveMirrored(opt.value)}
                className={`rounded-lg py-1 text-xs font-semibold transition ${
                  saveMirrored === opt.value
                    ? 'bg-pastel-blue text-primary ring-1 ring-sky-400/45'
                    : 'bg-canvas text-muted hover:text-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Output Format */}
        <div className="rounded-xl border border-line bg-canvas p-3">
          <p className="mb-2 text-[11px] font-medium text-muted">
            Capture Format
          </p>
          <div className="grid grid-cols-2 gap-1">
            {['jpeg', 'png'].map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => onChangeFormat(fmt)}
                className={`rounded-lg py-1 text-xs font-semibold uppercase transition ${
                  captureFormat === fmt
                    ? 'bg-pastel-lavender text-violet-800 ring-1 ring-violet-400/45'
                    : 'bg-canvas text-muted hover:text-slate-700'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {captureError && (
        <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-100 px-3 py-2 text-xs text-rose-800">
          {captureError}
        </p>
      )}

      <p className="mt-3 text-[11px] text-muted">
        Shortcut: Press <kbd className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-slate-700">Space</kbd> when camera is active to trigger manual capture.
      </p>
    </div>
  )
}
