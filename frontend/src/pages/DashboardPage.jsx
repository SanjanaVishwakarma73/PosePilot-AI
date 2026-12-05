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
      <div className="panel flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-end sm:p-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-pastel-lavender px-3 py-1 text-xs font-medium text-violet-800">
            <LayoutDashboard className="h-3.5 w-3.5 text-primary" />
            <span>Personal Studio Workspace</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            Revisit your saved poses and find recommendations for your next shoot.
          </p>
        </div>

        <Link
          to="/studio"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-primary-hover"
        >
          <Camera className="h-4 w-4" />
          <span>Open AI Studio</span>
        </Link>
      </div>

      {/* Saved Poses Section */}
      <section className="panel mt-6 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-pastel-blue text-primary">
              <Bookmark className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-ink">
                Saved Poses ({savedPoses.length})
              </h2>
              <p className="text-xs text-muted">
                Reference poses you bookmarked for quick studio access
              </p>
            </div>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary transition hover:text-primary"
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
                className="flex items-center gap-4 rounded-xl border border-line bg-canvas p-4"
              >
                <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg border border-line bg-surface p-1">
                  <PoseIllustration
                    variant={pose.illustration}
                    className="h-full w-auto"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">
                    {pose.title}
                  </p>
                  <p className="text-xs text-primary">
                    {pose.category} · {pose.difficulty}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleUseInStudio(pose.id)}
                      className="rounded-lg bg-pastel-lavender px-2.5 py-1 text-[11px] font-semibold text-violet-800 ring-1 ring-violet-400/30 transition hover:bg-pastel-lavender"
                    >
                      Use in Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSavePose(pose.id)}
                      aria-label={`Remove ${pose.title} from saved poses`}
                      className="rounded-lg border border-line p-1 text-muted transition hover:border-red-400/30 hover:text-red-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-line bg-canvas p-8 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No poses saved yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Bookmark poses in Explore Poses to build your personal shot list.
            </p>
            <Link
              to="/explore"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-canvas px-4 py-2 text-xs font-semibold text-slate-700 ring-1 ring-line transition hover:bg-canvas"
            >
              <Compass className="h-3.5 w-3.5 text-primary" />
              <span>Explore Reference Poses</span>
            </Link>
          </div>
        )}
      </section>

      {/* Recommended Poses Section */}
      <div className="mt-6">
        <RecommendationPanel
          recommendationResult={recommendationResult}
          onTryPose={handleUseInStudio}
          title="Recommended Poses"
          subtitle="Personalized pose picks adapting to your photography preferences, saved poses, and interactions."
        />
      </div>
      {/* Empty States: Session History & Progress Analytics */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Session History Empty State */}
        <section className="rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/25 bg-pastel-lavender text-violet-800">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Session History
                </h2>
                <p className="text-xs text-muted">
                  Recorded posture & framing shoots
                </p>
              </div>
            </div>
            <span className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-[11px] text-muted">
              Unavailable
            </span>
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-line bg-canvas p-8 text-center">
            <Clock className="mx-auto h-8 w-8 text-muted" />
            <h3 className="mt-3 text-sm font-semibold text-slate-700">
              No capture sessions recorded yet
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-muted">
              Session history is not available. Open AI Studio to view your local photo gallery.
            </p>
          </div>
        </section>

        {/* Progress Analytics Empty State */}
        <section className="rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-pastel-blue text-primary">
                <BarChart3 className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Progress Analytics
                </h2>
                <p className="text-xs text-muted">
                  Posture alignment & framing trends
                </p>
              </div>
            </div>
            <span className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-[11px] text-muted">
              Unavailable
            </span>
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-line bg-canvas p-8 text-center">
            <BarChart3 className="mx-auto h-8 w-8 text-muted" />
            <h3 className="mt-3 text-sm font-semibold text-slate-700">
              No analytics data available
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-muted">
              Trends will appear when session tracking is available.
            </p>
          </div>
        </section>
      </div>

    </div>
  )
}
