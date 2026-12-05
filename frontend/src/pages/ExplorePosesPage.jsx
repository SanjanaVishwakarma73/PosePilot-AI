import { Compass, Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PoseCard } from '../components/common/PoseCard'
import { PoseDetailModal } from '../components/common/PoseDetailModal'
import { RecommendationPanel } from '../components/recommendations/RecommendationPanel'
import { DIFFICULTY_LEVELS, POSE_CATEGORIES } from '../data/posesData'
import { usePoseLibrary } from '../hooks/usePoseLibrary'
import { usePoseRecommendations } from '../hooks/usePoseRecommendations'

export function ExplorePosesPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || 'All'
  const validInitialCategory =
    initialCategory === 'All' || POSE_CATEGORIES.includes(initialCategory)
      ? initialCategory
      : 'All'

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(validInitialCategory)
  const [selectedDifficulty, setSelectedDifficulty] = useState('All')
  const [inspectedPose, setInspectedPose] = useState(null)

  const { poses, selectedPoseId, setSelectedPoseId, toggleSavePose, isPoseSaved } =
    usePoseLibrary()
  const recommendationResult = usePoseRecommendations({ topK: 5 })

  const handleCategoryChange = (category) => {
    setSelectedCategory(category)
    if (category === 'All') {
      searchParams.delete('category')
      setSearchParams(searchParams, { replace: true })
    } else {
      setSearchParams({ category }, { replace: true })
    }
  }

  const filteredPoses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return poses.filter((pose) => {
      const matchesCategory =
        selectedCategory === 'All' || pose.category === selectedCategory
      const matchesDifficulty =
        selectedDifficulty === 'All' || pose.difficulty === selectedDifficulty
      const matchesQuery =
        !query ||
        pose.title.toLowerCase().includes(query) ||
        pose.category.toLowerCase().includes(query) ||
        pose.summary.toLowerCase().includes(query) ||
        pose.framing.toLowerCase().includes(query) ||
        pose.instructions.some((step) => step.toLowerCase().includes(query))

      return matchesCategory && matchesDifficulty && matchesQuery
    })
  }, [poses, searchQuery, selectedCategory, selectedDifficulty])

  const handleUseInStudio = (poseId) => {
    setSelectedPoseId(poseId)
    setInspectedPose(null)
    navigate('/studio')
  }

  const clearFilters = () => {
    setSearchQuery('')
    handleCategoryChange('All')
    setSelectedDifficulty('All')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="panel bg-linear-to-br from-surface to-pastel-blue/45 p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-pastel-blue px-3 py-1 text-xs font-medium text-primary">
          <Compass className="h-3.5 w-3.5" />
          <span>Pose library</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Explore Poses
        </h1>
        <p className="max-w-2xl text-sm text-muted sm:text-base">
          Find a reference for your next photo. Browse by style or difficulty, then open a pose in AI Studio for live guidance.
        </p>
        <a href="#pose-recommendations" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">See personalized recommendations</a>
      </div>

      {/* Search & Filters */}
      <div className="panel mt-6 p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search poses by title, framing, or posture cue..."
              aria-label="Search poses"
              className="w-full rounded-xl border border-line bg-surface py-2.5 pr-10 pl-10 text-sm text-ink placeholder-muted transition focus:border-violet-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-muted" />
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              aria-label="Filter by difficulty"
              className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-slate-700 focus:border-violet-400"
            >
              <option value="All">All Difficulties</option>
              {DIFFICULTY_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
        </div>

      </div>

      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8" aria-label="Filter by category">
        {['All', ...POSE_CATEGORIES].map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={selectedCategory === category}
            data-category={category}
            onClick={() => handleCategoryChange(category)}
            className="category-tile flex min-h-14 items-center justify-between gap-2 rounded-xl border border-transparent px-3 py-2 text-left text-sm font-semibold text-ink transition hover:border-blue-400 aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary lg:flex-col lg:items-start"
          >
            {category === 'All' ? 'All poses' : category}
            <span className="rounded-full bg-white/75 px-2 py-0.5 text-xs text-slate-700">
              {category === 'All' ? poses.length : poses.filter((pose) => pose.category === category).length}
            </span>
          </button>
        ))}
      </div>

      {/* Results Count */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-muted" aria-live="polite">
        <span>
          Showing <strong className="text-slate-700">{filteredPoses.length}</strong>{' '}
          of {poses.length} reference poses
        </span>
        {(searchQuery || selectedCategory !== 'All' || selectedDifficulty !== 'All') && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-primary transition hover:text-primary"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Pose Cards Grid */}
      {filteredPoses.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPoses.map((pose) => (
            <PoseCard
              key={pose.id}
              pose={pose}
              isSaved={isPoseSaved(pose.id)}
              isSelected={selectedPoseId === pose.id}
              onToggleSave={toggleSavePose}
              onSelectForStudio={handleUseInStudio}
              onInspect={setInspectedPose}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
          <p className="text-base font-semibold text-ink">
            No poses match your current filters
          </p>
          <p className="mt-1 text-sm text-muted">
            Try clearing your search term or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-xl bg-pastel-lavender px-4 py-2 text-xs font-semibold text-violet-800 ring-1 ring-violet-400/35 transition hover:bg-pastel-lavender"
          >
            Show All Poses
          </button>
        </div>
      )}

      {/* AI Recommended Poses */}
      <div id="pose-recommendations" className="mt-10 scroll-mt-24">
        <RecommendationPanel
          recommendationResult={recommendationResult}
          onTryPose={handleUseInStudio}
          defaultShowPreferences
          subtitle="Tailored to your photography style, framing, difficulty, and saved pose history."
        />
      </div>

      <PoseDetailModal
        pose={inspectedPose}
        isSaved={inspectedPose ? isPoseSaved(inspectedPose.id) : false}
        onClose={() => setInspectedPose(null)}
        onToggleSave={toggleSavePose}
        onUseInStudio={handleUseInStudio}
      />
    </div>
  )
}
