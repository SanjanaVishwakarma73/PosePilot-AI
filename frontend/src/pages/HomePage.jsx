import {
  Aperture,
  ArrowRight,
  Camera,
  Compass,
  Focus,
  Grid3x3,
  Layers,
  ScanLine,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { PoseIllustration } from '../components/common/PoseIllustration'
import { POSE_CATEGORIES, POSES_DATA } from '../data/posesData'

const FEATURES = [
  {
    icon: ScanLine,
    title: 'Real-Time Pose Detection',
    description:
      'Designed for 33-point MediaPipe skeletal landmark extraction to track head, shoulders, torso, and limb angles.',
    phase: 'Phase 2',
  },
  {
    icon: Focus,
    title: 'Posture Analysis',
    description:
      'Evaluates shoulder levelness, spine alignment, symmetry, and natural joint angles for poised photography.',
    phase: 'Phase 2–3',
  },
  {
    icon: Layers,
    title: 'Reference Pose Matching',
    description:
      'Compares your live stance against curated studio reference poses with actionable limb-by-limb corrections.',
    phase: 'Phase 3',
  },
  {
    icon: Compass,
    title: 'Camera Positioning Guidance',
    description:
      'Analyzes rule-of-thirds placement, headroom, subject distance, and horizon tilt for stronger compositions.',
    phase: 'Phase 4',
  },
]

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Select a Reference Pose',
    description:
      'Browse curated poses across Portrait, Casual, Street, Travel, Professional, Sitting, and Fashion categories.',
  },
  {
    step: '02',
    title: 'Align Inside the Studio Frame',
    description:
      'Open the AI Studio viewfinder with Rule-of-Thirds or Golden Ratio framing guides and skeleton overlay.',
  },
  {
    step: '03',
    title: 'Follow Real-Time Guidance',
    description:
      'Receive posture cues and camera positioning hints once live computer vision pipelines are active.',
  },
  {
    step: '04',
    title: 'Review & Refine Sessions',
    description:
      'Save favorite poses to your personal Dashboard and track your improvement across upcoming phases.',
  },
]

const CATEGORY_META = {
  Casual: { subtitle: 'Relaxed everyday silhouettes', illustration: 'casual' },
  Professional: { subtitle: 'Sharp studio & LinkedIn frames', illustration: 'professional' },
  Portrait: { subtitle: 'Expressive close-up geometry', illustration: 'portrait' },
  Street: { subtitle: 'Dynamic urban motion lines', illustration: 'street' },
  Travel: { subtitle: 'Scenic environmental framing', illustration: 'travel' },
  Sitting: { subtitle: 'Balanced seated compositions', illustration: 'sitting' },
  Fashion: { subtitle: 'Editorial stance & drape', illustration: 'fashion' },
}

export function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative border-b border-white/10">
        <div className="studio-grid-bg pointer-events-none absolute inset-0 opacity-45" />
        <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="pointer-events-none absolute top-24 right-1/6 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="space-y-7 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-1.5 text-xs font-medium text-violet-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              <span>Your AI-powered personal photography assistant.</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                Find Your Perfect{' '}
                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-sky-400 bg-clip-text text-transparent">
                  Pose with AI
                </span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                PosePilot AI brings intelligent posture guidance, reference pose
                libraries, and camera framing tools into a focused dark-studio
                workspace built for creators and solo shoots.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/studio"
                className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-violet-950/50 transition hover:scale-[1.02] hover:brightness-110"
              >
                <Camera className="h-4 w-4" />
                <span>Start AI Studio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-zinc-100 backdrop-blur-md transition hover:border-violet-400/40 hover:bg-white/10"
              >
                <Compass className="h-4 w-4 text-sky-400" />
                <span>Explore Poses</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-xs">
              <div>
                <p className="font-semibold text-white">
                  {POSE_CATEGORIES.length} Categories
                </p>
                <p className="mt-0.5 text-zinc-400">Curated studio styles</p>
              </div>
              <div>
                <p className="font-semibold text-white">
                  {POSES_DATA.length} Reference Poses
                </p>
                <p className="mt-0.5 text-zinc-400">Step-by-step cues</p>
              </div>
              <div>
                <p className="font-semibold text-white">Studio Grids</p>
                <p className="mt-0.5 text-zinc-400">Thirds & Golden Ratio</p>
              </div>
            </div>
          </div>

          {/* Photography-Inspired Hero Visual */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg rounded-3xl border border-white/15 bg-zinc-900/60 p-4 shadow-2xl shadow-black/70 backdrop-blur-xl">
              {/* Top Viewfinder Metadata Bar */}
              <div className="mb-3 flex items-center justify-between rounded-xl border border-white/10 bg-black/50 px-4 py-2 text-[11px] font-mono text-zinc-400">
                <span className="inline-flex items-center gap-1.5 text-zinc-200">
                  <Aperture className="h-3.5 w-3.5 text-violet-400" />
                  STUDIO PREVIEW
                </span>
                <span>16:9 · RULE OF THIRDS</span>
                <span className="text-sky-400">PHASE 1 UI</span>
              </div>

              {/* Viewfinder Frame */}
              <div className="relative flex h-80 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#06070c] sm:h-96">
                <div className="studio-grid-bg pointer-events-none absolute inset-0 opacity-50" />
                <div className="animate-studio-pulse pointer-events-none absolute h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />

                {/* Rule of Thirds Hairlines */}
                <div className="pointer-events-none absolute inset-4">
                  <div className="absolute top-0 bottom-0 left-1/3 w-px bg-sky-400/20" />
                  <div className="absolute top-0 bottom-0 left-2/3 w-px bg-sky-400/20" />
                  <div className="absolute top-1/3 right-0 left-0 h-px bg-sky-400/20" />
                  <div className="absolute top-2/3 right-0 left-0 h-px bg-sky-400/20" />
                </div>

                {/* Corner Reticles */}
                <div className="pointer-events-none absolute inset-4">
                  <span className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-violet-400" />
                  <span className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-sky-400" />
                  <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-sky-400" />
                  <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-violet-400" />
                </div>

                <div className="animate-float-slow relative z-10 flex items-center justify-center">
                  <PoseIllustration variant="fashion" className="h-72 w-auto" />
                </div>

                {/* Floating Studio Guide Chip */}
                <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/70 px-3.5 py-2.5 text-xs backdrop-blur-md">
                  <span className="flex items-center gap-2 text-zinc-200">
                    <Grid3x3 className="h-4 w-4 text-sky-400" />
                    Reference Silhouette Guide
                  </span>
                  <span className="rounded-md bg-violet-500/20 px-2 py-0.5 text-[11px] font-medium text-violet-200">
                    Editorial Contrapposto
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold tracking-wider text-violet-400 uppercase">
            Core Capabilities
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Designed like a modern photography studio
          </h2>
          <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
            Every panel in PosePilot AI is architected around real computer
            vision workflows—cleanly separating live framing, posture alignment,
            and reference guidance.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, description, phase }) => (
            <div
              key={title}
              className="group rounded-2xl border border-white/10 bg-zinc-900/50 p-6 backdrop-blur-md transition duration-300 hover:border-violet-400/40 hover:bg-zinc-900/80"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/25 bg-gradient-to-br from-violet-500/20 to-sky-500/15 text-violet-300 transition group-hover:scale-105">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-400">
                  {phase}
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-white">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-white/10 bg-zinc-950/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wider text-sky-400 uppercase">
                Workflow
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-white">
                How PosePilot AI Works
              </h2>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-300 transition hover:text-violet-200"
            >
              <span>Read technical architecture</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/10 bg-zinc-900/50 p-6"
              >
                <span className="font-mono text-sm font-bold text-sky-400">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Photography Pose Categories */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-wider text-violet-400 uppercase">
              Curated Library
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Photography Pose Categories
            </h2>
            <p className="text-sm text-zinc-400">
              Jump straight into a style to inspect posture steps and camera
              framing guidance.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/10"
          >
            <span>View All Poses</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {POSE_CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category]
            const count = POSES_DATA.filter(
              (pose) => pose.category === category,
            ).length

            return (
              <Link
                key={category}
                to={`/explore?category=${encodeURIComponent(category)}`}
                className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-zinc-900/55 p-4 transition duration-200 hover:border-sky-400/40 hover:bg-zinc-900/90"
              >
                <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-zinc-950 p-1">
                  <PoseIllustration
                    variant={meta.illustration}
                    className="h-full w-auto transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white group-hover:text-sky-300">
                      {category}
                    </h3>
                    <span className="text-[11px] text-zinc-500">
                      {count} poses
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{meta.subtitle}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
