import { ArrowRight, Camera, Code2, Focus, Hand, ScanLine, ShieldCheck, Target } from 'lucide-react'
import { Link } from 'react-router-dom'

const PIPELINE = [
  { icon: Camera, title: 'Read the camera stream', description: 'The browser previews the camera feed and provides frames to the MediaPipe video tasks.' },
  { icon: ScanLine, title: 'Detect pose landmarks', description: 'MediaPipe Pose Landmarker Lite estimates 33 body landmarks. A separate MediaPipe task recognizes the hand gestures used for the photo timer.' },
  { icon: Focus, title: 'Analyze alignment and framing', description: 'PosePilot computes joint angles and compares normalized geometry with the selected reference. Framing uses subject position, visible body coverage and headroom.' },
  { icon: Hand, title: 'Recommend and capture', description: 'The recommendation engine ranks poses using framing, pose similarity, preferences and interactions. Capture manually, with a timer, or by gesture.' },
]

const TECHNOLOGY = [
  ['React, Vite and Tailwind CSS', 'The routed studio, pose catalog, and dashboard use shared responsive components.'],
  ['MediaPipe Tasks Vision and WebAssembly', 'Pretrained models run in the browser, with GPU initialization and a CPU fallback.'],
  ['JavaScript geometry and ranking', 'Authored reference poses support alignment scoring and content-based recommendations.'],
  ['Browser storage', 'Preferences and bookmarks are saved locally. The Studio gallery offers optional local photo storage.'],
]

export function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="panel bg-linear-to-br from-surface to-pastel-blue/45 p-6 sm:p-10">
        <p className="text-sm font-semibold text-primary">B.Tech CSE Major Project</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">About PosePilot AI</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700">
          PosePilot helps people judge their posture and camera framing during solo photography. It combines live computer vision, a curated pose library, and hands-free capture in a browser workspace.
        </p>
        <Link to="/studio" className="button-primary mt-6">Open AI Studio <ArrowRight className="size-4" /></Link>
      </header>

      <section aria-labelledby="project-objectives" className="panel p-6 sm:p-8">
        <Target className="mb-3 size-6 text-primary" />
        <h2 id="project-objectives" className="text-2xl font-bold tracking-tight">Project objectives</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
          <li>Help users see how their stance aligns with a chosen reference pose.</li>
          <li>Give practical feedback about posture and composition before capture.</li>
          <li>Make solo photography easier with a gesture-controlled timer.</li>
        </ul>
      </section>

      <section aria-labelledby="project-pipeline">
        <h2 id="project-pipeline" className="text-2xl font-bold tracking-tight">How the AI pipeline works</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PIPELINE.map(({ icon: Icon, title, description }) => (
            <li key={title} className="panel p-5">
              <span className="grid size-10 place-items-center rounded-xl bg-pastel-blue text-primary"><Icon className="size-5" /></span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="project-technology" className="panel p-6 sm:p-8">
        <Code2 className="mb-3 size-6 text-primary" />
        <h2 id="project-technology" className="text-2xl font-bold tracking-tight">Technology in use</h2>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {TECHNOLOGY.map(([name, description]) => (
            <div key={name} className="rounded-xl border border-line bg-canvas p-4">
              <dt className="font-semibold">{name}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted">{description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-2xl border border-blue-100 bg-pastel-blue/55 p-6 sm:p-8">
        <ShieldCheck className="mb-3 size-6 text-primary" />
        <h2 className="text-xl font-bold">Camera privacy and scoring</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Camera frames and pose analysis stay in the browser. The alignment score is an experimental photography aid based on the selected reference.
        </p>
      </section>
    </div>
  )
}
