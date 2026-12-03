import { Aperture, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#07080d]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4 md:col-span-2">
            <BrandLogo showTagline />
            <p className="max-w-md text-sm leading-relaxed text-zinc-400">
              Your AI-powered personal photography assistant. Engineered for
              real-time pose guidance, posture alignment, reference matching, and
              camera framing intelligence.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
              <Aperture className="h-3.5 w-3.5 text-sky-400" />
              Phase 1 UI Foundation · BTech CSE Major Project
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
              Workspace
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li>
                <Link to="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/studio" className="transition hover:text-white">
                  AI Studio
                </Link>
              </li>
              <li>
                <Link to="/explore" className="transition hover:text-white">
                  Explore Poses
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="transition hover:text-white">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
              Project
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1 transition hover:text-white"
                >
                  Architecture & Tech Stack
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
              <li className="text-zinc-500">
                Phase 2: Webcam & Pose Detection (Upcoming)
              </li>
              <li className="text-zinc-500">
                Phase 3+: Matching, Framing & ML Models
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {CURRENT_YEAR} PosePilot AI. BTech CSE Major Project.</p>
          <p>Dark Studio Design System · React + Vite + Tailwind CSS</p>
        </div>
      </div>
    </footer>
  )
}
