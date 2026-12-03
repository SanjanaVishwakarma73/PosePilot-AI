import {
  AlertCircle,
  Aperture,
  BrainCircuit,
  Camera,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  Target,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const OBJECTIVES = [
  'Deliver real-time human pose landmark detection from camera streams using MediaPipe and OpenCV.',
  'Analyze joint angles, shoulder symmetry, and body alignment to generate clear posture corrections.',
  'Match user posture against a structured library of curated reference poses across multiple photography categories.',
  'Provide camera positioning and composition guidance (headroom, rule-of-thirds placement, subject distance, and tilt).',
  'Train and evaluate Scikit-learn and PyTorch models for pose recommendation and posture quality scoring.',
  'Persist custom reference poses and capture session history in MongoDB via FastAPI REST endpoints.',
]

const TECH_STACK = [
  {
    icon: Layers,
    name: 'React + Vite + Tailwind CSS',
    role: 'Frontend Studio UI',
    details:
      'Modular dark-studio interface, responsive layouts, interactive framing grids, and pose catalog navigation.',
    status: 'Active in Phase 1',
  },
  {
    icon: Cpu,
    name: 'Python & FastAPI',
    role: 'REST & Inference Backend',
    details:
      'High-performance asynchronous API layer connecting browser frames with computer vision and ML inference pipelines.',
    status: 'Planned (Phase 2+)',
  },
  {
    icon: Camera,
    name: 'MediaPipe & OpenCV',
    role: 'Computer Vision & Framing',
    details:
      '33-keypoint human pose landmark extraction, bounding geometry checks, rule-of-thirds calculations, and image preprocessing.',
    status: 'Planned (Phase 2–4)',
  },
  {
    icon: BrainCircuit,
    name: 'NumPy, Scikit-learn & PyTorch',
    role: 'ML & Deep Learning Intelligence',
    details:
      'Vectorized joint-angle similarity, pose classification with Scikit-learn, and neural posture scoring with PyTorch.',
    status: 'Planned (Phase 5)',
  },
  {
    icon: Database,
    name: 'MongoDB',
    role: 'Session & Library Persistence',
    details:
      'Document storage for user capture sessions, posture feedback logs, saved poses, and custom pose templates.',
    status: 'Planned (Phase 6)',
  },
]

export function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header / Introduction */}
      <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900/90 via-[#0d0f1a] to-zinc-900/70 p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-200">
          <Aperture className="h-3.5 w-3.5 text-sky-400" />
          <span>BTech CSE Major Project</span>
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          About PosePilot AI
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
          <strong className="text-white">PosePilot AI</strong> is an intelligent
          personal photography assistant combining computer vision, machine
          learning, and deep learning to help users achieve natural posture,
          accurate reference pose matching, and well-balanced camera framing in
          real time.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/studio"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
          >
            <Camera className="h-4 w-4" />
            <span>Preview AI Studio</span>
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition hover:bg-white/10"
          >
            <span>Explore Pose Catalog</span>
          </Link>
        </div>
      </section>

      {/* Problem Statement & Objectives */}
      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-6 backdrop-blur-xl lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/15 text-violet-300">
              <AlertCircle className="h-4 w-4" />
            </div>
            <h2 className="text-lg font-semibold text-white">
              Problem Statement
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            Everyday users, solo travelers, and content creators frequently
            struggle to hold natural postures or judge camera composition when
            shooting without an experienced photographer. Standard camera apps
            offer static grid lines but provide no feedback on limb alignment,
            headroom, tilt, or how closely a subject matches an intended pose.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            PosePilot AI addresses this gap by uniting structured visual pose
            references with automated computer-vision posture analysis and
            real-time framing guidance.
          </p>
        </section>

        <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-6 backdrop-blur-xl lg:col-span-7">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-sky-300">
              <Target className="h-4 w-4" />
            </div>
            <h2 className="text-lg font-semibold text-white">
              Project Objectives
            </h2>
          </div>

          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {OBJECTIVES.map((objective, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-white/5 bg-black/25 p-3.5 text-xs leading-relaxed text-zinc-300"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>{objective}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Planned AI and ML Technologies */}
      <section className="mt-10">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-violet-400 uppercase">
            Technical Architecture
          </p>
          <h2 className="text-2xl font-bold text-white">
            Planned AI, ML & Full-Stack Technologies
          </h2>
          <p className="text-sm text-zinc-400">
            Incremental engineering roadmap from Phase 1 frontend foundation to
            deep-learning inference and persistence.
          </p>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TECH_STACK.map(({ icon: Icon, name, role, details, status }) => (
            <div
              key={name}
              className="rounded-2xl border border-white/10 bg-zinc-900/60 p-6 backdrop-blur-xl transition hover:border-violet-400/35"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/25 bg-gradient-to-br from-violet-500/20 to-sky-500/15 text-violet-300">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                  {status}
                </span>
              </div>

              <h3 className="mt-4 text-base font-semibold text-white">{name}</h3>
              <p className="text-xs font-medium text-sky-400">{role}</p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                {details}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
