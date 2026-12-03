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
      <div className="space-y-2 border-b border-white/10 pb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
          <Compass className="h-3.5 w-3.5" />
          <span>Reference Pose Catalog</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Explore Poses
        </h1>
        <p className="max-w-2xl text-sm text-zinc-400 sm:text-base">
          Search across seven curated photography categories, filter by
          difficulty level, inspect posture instructions, and send any pose to
          the AI Studio.
        </p>
      </div>

      {/* AI Recommended Poses */}
      <div className="mt-8">
        <RecommendationPanel
          recommendationResult={recommendationResult}
          onTryPose={handleUseInStudio}
          defaultShowPreferences
          subtitle="Tailored to your photography style, framing, difficulty, and saved pose history."
        />
      </div>

      {/* Search & Filters */}
      <div className="mt-8 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search poses by title, framing, or posture cue..."
              aria-label="Search poses"
              className="w-full rounded-xl border border-white/15 bg-zinc-900/70 py-2.5 pr-10 pl-10 text-sm text-white placeholder-zinc-500 backdrop-blur-md transition focus:border-violet-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-zinc-400" />
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              aria-label="Filter by difficulty"
              className="rounded-xl border border-white/15 bg-zinc-900/70 px-3.5 py-2.5 text-sm text-zinc-200 focus:border-violet-400 focus:outline-none"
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

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...POSE_CATEGORIES].map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleCategoryChange(category)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                selectedCategory === category
                  ? 'border-violet-400/50 bg-gradient-to-r from-violet-600/30 to-sky-500/25 text-white shadow-sm'
                  : 'border-white/10 bg-white/5 text-zinc-400 hover:border-white/20 hover:text-zinc-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-xs text-zinc-400">
        <span>
          Showing <strong className="text-zinc-200">{filteredPoses.length}</strong>{' '}
          of {poses.length} reference poses
        </span>
        {(searchQuery || selectedCategory !== 'All' || selectedDifficulty !== 'All') && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sky-400 transition hover:text-sky-300"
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
        <div className="mt-10 rounded-2xl border border-dashed border-white/15 bg-zinc-900/40 p-12 text-center">
          <p className="text-base font-semibold text-white">
            No poses match your current filters
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Try clearing your search term or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-xl bg-violet-600/25 px-4 py-2 text-xs font-semibold text-violet-200 ring-1 ring-violet-400/35 transition hover:bg-violet-600/35"
          >
            Show All Poses
          </button>
        </div>
      )}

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
