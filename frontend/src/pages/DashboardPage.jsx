import {
  BarChart3,
  Bookmark,
  Camera,
  Clock,
  Compass,
  LayoutDashboard,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { PoseIllustration } from '../components/common/PoseIllustration'
import { RecommendationPanel } from '../components/recommendations/RecommendationPanel'
import { usePoseLibrary } from '../hooks/usePoseLibrary'
import { usePoseRecommendations } from '../hooks/usePoseRecommendations'

export function DashboardPage() {
  const navigate = useNavigate()
  const {
    savedPoses,
    setSelectedPoseId,
    toggleSavePose,
  } = usePoseLibrary()
  const recommendationResult = usePoseRecommendations({ topK: 5 })

  const handleUseInStudio = (poseId) => {
    setSelectedPoseId(poseId)
    navigate('/studio')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200">
            <LayoutDashboard className="h-3.5 w-3.5 text-sky-400" />
            <span>Personal Studio Workspace</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage saved reference poses and prepare for capture session
            tracking in upcoming phases.
          </p>
        </div>

        <Link
          to="/studio"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/40 transition hover:brightness-110"
        >
          <Camera className="h-4 w-4" />
          <span>Open AI Studio</span>
        </Link>
      </div>

      {/* Empty States: Session History & Progress Analytics */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Session History Empty State */}
        <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/15 text-violet-300">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">
                  Session History
                </h2>
                <p className="text-xs text-zinc-400">
                  Recorded posture & framing shoots
                </p>
              </div>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-400">
              0 sessions
            </span>
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-white/15 bg-black/25 p-8 text-center">
            <Clock className="mx-auto h-8 w-8 text-zinc-600" />
            <h3 className="mt-3 text-sm font-semibold text-zinc-200">
              No capture sessions recorded yet
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-400">
              Session logs will appear here once webcam pose detection (Phase 2)
              and MongoDB persistence (Phase 6) are connected.
            </p>
          </div>
        </section>

        {/* Progress Analytics Empty State */}
        <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-sky-300">
                <BarChart3 className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">
                  Progress Analytics
                </h2>
                <p className="text-xs text-zinc-400">
                  Posture alignment & framing trends
                </p>
              </div>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-400">
              Not analyzed
            </span>
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-white/15 bg-black/25 p-8 text-center">
            <BarChart3 className="mx-auto h-8 w-8 text-zinc-600" />
            <h3 className="mt-3 text-sm font-semibold text-zinc-200">
              No analytics data available
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-400">
              PosePilot AI does not show simulated scores. Real posture accuracy
              and consistency metrics will populate from verified sessions.
            </p>
          </div>
        </section>
      </div>

      {/* Saved Poses Section */}
      <section className="mt-10 rounded-2xl border border-white/10 bg-zinc-900/60 p-6 backdrop-blur-xl">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-sky-300">
              <Bookmark className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Saved Poses ({savedPoses.length})
              </h2>
              <p className="text-xs text-zinc-400">
                Reference poses you bookmarked for quick studio access
              </p>
            </div>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 transition hover:text-sky-300"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Browse Pose Library</span>
          </Link>
        </div>

        {savedPoses.length > 0 ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedPoses.map((pose) => (
              <div
                key={pose.id}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-black/30 p-4"
              >
                <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-zinc-950 p-1">
                  <PoseIllustration
                    variant={pose.illustration}
                    className="h-full w-auto"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">
                    {pose.title}
                  </p>
                  <p className="text-xs text-violet-300">
                    {pose.category} · {pose.difficulty}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleUseInStudio(pose.id)}
                      className="rounded-lg bg-violet-600/30 px-2.5 py-1 text-[11px] font-semibold text-violet-100 ring-1 ring-violet-400/30 transition hover:bg-violet-600/45"
                    >
                      Use in Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSavePose(pose.id)}
                      aria-label={`Remove ${pose.title} from saved poses`}
                      className="rounded-lg border border-white/10 p-1 text-zinc-400 transition hover:border-red-400/30 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-white/15 bg-black/25 p-8 text-center">
            <p className="text-sm font-semibold text-zinc-200">
              No poses saved yet
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Bookmark poses in Explore Poses to build your personal shot list.
            </p>
            <Link
              to="/explore"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 ring-1 ring-white/15 transition hover:bg-white/10"
            >
              <Compass className="h-3.5 w-3.5 text-sky-400" />
              <span>Explore Reference Poses</span>
            </Link>
          </div>
        )}
      </section>

      {/* Recommended Poses Section */}
      <div className="mt-10">
        <RecommendationPanel
          recommendationResult={recommendationResult}
          onTryPose={handleUseInStudio}
          title="Recommended Poses"
          subtitle="Personalized pose picks adapting to your photography preferences, saved poses, and interactions."
        />
      </div>
    </div>
  )
}
