import { ArrowRight, Camera, Compass, Focus, Hand, ScanLine } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PoseIllustration } from '../components/common/PoseIllustration'
import { POSE_CATEGORIES, POSES_DATA } from '../data/posesData'

const FEATURES = [
  { icon: ScanLine, title: 'Live pose feedback', description: 'See your body landmarks and get practical posture cues as you move.', color: 'bg-pastel-blue text-primary' },
  { icon: Focus, title: 'Reference matching', description: 'Compare your stance with a reference and see where to adjust your alignment.', color: 'bg-pastel-lavender text-violet-800' },
  { icon: Compass, title: 'Camera framing', description: 'Refine your position, headroom, and composition before you take the shot.', color: 'bg-pastel-mint text-emerald-800' },
  { icon: Hand, title: 'Hands-free capture', description: 'Start the photo timer by pointing up. Show an open palm to cancel it.', color: 'bg-pastel-peach text-orange-800' },
]

const CATEGORY_DESCRIPTIONS = {
  Casual: 'Everyday poses',
  Professional: 'Polished headshots',
  Portrait: 'Expressive close-ups',
  Street: 'Movement and angles',
  Travel: 'Scenic compositions',
  Sitting: 'Seated portraits',
  Fashion: 'Editorial silhouettes',
}

export function HomePage() {
  return (
    <>
      <section className="border-b border-line bg-linear-to-br from-surface to-pastel-blue/45">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:px-8 lg:py-20">
          <div>
            <p className="mb-4 text-sm font-semibold text-primary">AI photography assistant</p>
            <h1 className="max-w-xl text-4xl leading-[1.04] font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Find your pose.<br /> <span className="text-primary">Frame your shot.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-700 sm:text-lg">
              Practice with reference poses and get live feedback on posture and framing. When you’re ready, take the photo with a hand gesture.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/studio" className="button-primary"><Camera className="size-4" /> Open AI Studio</Link>
              <Link to="/explore" className="button-secondary">Explore Poses <ArrowRight className="size-4" /></Link>
            </div>
            <p className="mt-6 text-sm text-muted">{POSES_DATA.length} reference poses across {POSE_CATEGORIES.length} photography categories</p>
          </div>

          <div className="panel min-w-0 p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-1 pb-3">
              <span className="inline-flex items-center gap-2 text-sm font-semibold"><ScanLine className="size-4 text-primary" /> Studio preview</span>
              <span className="rounded-full bg-pastel-blue px-3 py-1 text-xs font-medium text-primary">Reference guide</span>
            </div>
            <div className="studio-grid-bg relative grid h-64 place-items-center overflow-hidden rounded-xl bg-slate-900 sm:h-80">
              <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-lg border border-blue-200/50">
                <div className="absolute inset-y-0 left-1/3 w-px bg-sky-200/35" />
                <div className="absolute inset-y-0 left-2/3 w-px bg-sky-200/35" />
                <div className="absolute inset-x-0 top-1/3 h-px bg-sky-200/35" />
                <div className="absolute inset-x-0 top-2/3 h-px bg-sky-200/35" />
              </div>
              <PoseIllustration variant="fashion" tone="dark" className="relative h-56 w-auto sm:h-72" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-3 pb-1 text-xs text-muted">
              <span className="font-semibold text-ink">Editorial Contrapposto</span>
              <span>Rule of thirds</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-labelledby="home-capabilities">
        <h2 id="home-capabilities" className="text-2xl font-bold tracking-tight sm:text-3xl">What you can do in the studio</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, description, color }) => (
            <article key={title} className="panel p-5 transition-shadow hover:shadow-md">
              <span className={`grid size-11 place-items-center rounded-xl ${color}`}><Icon className="size-5" /></span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface" aria-labelledby="home-categories">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="home-categories" className="text-2xl font-bold tracking-tight sm:text-3xl">Browse by photography style</h2>
            <Link to="/explore" className="button-secondary">View all poses <ArrowRight className="size-4" /></Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {POSE_CATEGORIES.map((category) => (
              <Link
                key={category}
                to={`/explore?category=${encodeURIComponent(category)}`}
                data-category={category}
                className="category-tile group flex min-w-0 flex-col justify-between gap-2 rounded-2xl border border-transparent p-3 transition hover:border-blue-300 hover:shadow-panel sm:p-4 xl:flex-row xl:items-center"
              >
                <div>
                  <h3 className="font-semibold">{category}</h3>
                  <p className="mt-1 text-xs text-slate-700">{CATEGORY_DESCRIPTIONS[category]}</p>
                </div>
                <PoseIllustration variant={category.toLowerCase()} className="h-17 w-auto shrink-0 self-center transition-transform group-hover:-translate-y-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-blue-100 bg-pastel-blue/55 p-6 sm:p-8">
          <div>
            <h2 className="text-xl font-bold">Ready to try a pose?</h2>
            <p className="mt-1 text-sm text-slate-700">Open the studio and select a reference to see live guidance.</p>
          </div>
          <Link to="/studio" className="button-primary">Open AI Studio <ArrowRight className="size-4" /></Link>
        </div>
      </section>
    </>
  )
}
