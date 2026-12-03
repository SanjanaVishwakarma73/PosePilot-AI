import { RotateCcw, SlidersHorizontal, Trash2 } from 'lucide-react'
import { useUserPreferences } from '../../hooks/useUserPreferences'

const STYLE_OPTIONS = [
  { value: 'any', label: 'Any Style' },
  { value: 'casual', label: 'Casual' },
  { value: 'professional', label: 'Professional' },
  { value: 'aesthetic', label: 'Aesthetic' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'creative', label: 'Creative' },
  { value: 'editorial', label: 'Editorial' },
]

const POSE_TYPE_OPTIONS = [
  { value: 'any', label: 'Any Pose Type' },
  { value: 'standing', label: 'Standing' },
  { value: 'sitting', label: 'Sitting' },
  { value: 'upper-body', label: 'Upper-Body' },
]

const FRAMING_OPTIONS = [
  { value: 'any', label: 'Any Framing' },
  { value: 'close-up', label: 'Close-Up' },
  { value: 'half-body', label: 'Half-Body' },
  { value: 'full-body', label: 'Full-Body' },
]

const DIFFICULTY_OPTIONS = [
  { value: 'any', label: 'Any Difficulty' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
]

const ORIENTATION_OPTIONS = [
  { value: 'any', label: 'Any Orientation' },
  { value: 'portrait', label: 'Portrait' },
  { value: 'landscape', label: 'Landscape' },
]

function SelectControl({ id, label, value, options, onChange }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-[11px] font-medium text-zinc-400">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/15 bg-zinc-950/90 px-3 py-2 text-xs text-zinc-100 focus:border-violet-400 focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export function PhotographyPreferences() {
  const {
    preferences,
    updatePreference,
    resetPreferences,
    interactionHistory,
    clearRecommendationHistory,
  } = useUserPreferences()

  const historyCount =
    (interactionHistory?.likedPoseIds?.length || 0) +
    (interactionHistory?.dislikedPoseIds?.length || 0) +
    (interactionHistory?.attemptedPoseIds?.length || 0)

  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          <SlidersHorizontal className="h-4 w-4 text-violet-400" />
          <span>Photography Preferences</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetPreferences}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Preferences</span>
          </button>

          {historyCount > 0 && (
            <button
              type="button"
              onClick={clearRecommendationHistory}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-200 transition hover:bg-rose-500/20"
            >
              <Trash2 className="h-3 w-3" />
              <span>Clear History ({historyCount})</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <SelectControl
          id="pref-style"
          label="Photography Style"
          value={preferences.photographyStyle}
          options={STYLE_OPTIONS}
          onChange={(val) => updatePreference('photographyStyle', val)}
        />
        <SelectControl
          id="pref-pose-type"
          label="Pose Type"
          value={preferences.poseType}
          options={POSE_TYPE_OPTIONS}
          onChange={(val) => updatePreference('poseType', val)}
        />
        <SelectControl
          id="pref-framing"
          label="Framing"
          value={preferences.framing}
          options={FRAMING_OPTIONS}
          onChange={(val) => updatePreference('framing', val)}
        />
        <SelectControl
          id="pref-difficulty"
          label="Difficulty"
          value={preferences.difficulty}
          options={DIFFICULTY_OPTIONS}
          onChange={(val) => updatePreference('difficulty', val)}
        />
        <SelectControl
          id="pref-orientation"
          label="Orientation"
          value={preferences.orientation}
          options={ORIENTATION_OPTIONS}
          onChange={(val) => updatePreference('orientation', val)}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-zinc-400">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={preferences.respectCameraFraming !== false}
            onChange={(e) =>
              updatePreference('respectCameraFraming', e.target.checked)
            }
            className="accent-violet-500"
          />
          <span>
            Filter out full-body poses automatically when feet are not visible in
            live camera view
          </span>
        </label>
        <span className="text-zinc-500">Saved locally in your browser</span>
      </div>
    </div>
  )
}
