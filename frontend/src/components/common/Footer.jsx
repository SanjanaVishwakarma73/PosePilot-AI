import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'

const WORKSPACE = [
  ['/', 'Home'],
  ['/explore', 'Explore Poses'],
  ['/studio', 'AI Studio'],
  ['/dashboard', 'Dashboard'],
]

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
          <div>
            <BrandLogo showTagline />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Find a reference pose, refine your framing, and take photos hands-free.
            </p>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold text-ink">Workspace</h2>
            <ul className="space-y-2 text-sm text-muted">
              {WORKSPACE.map(([path, label]) => (
                <li key={path}><Link to={path} className="transition hover:text-primary">{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold text-ink">Project</h2>
            <Link to="/about" className="inline-flex items-center gap-1 text-sm text-muted transition hover:text-primary">
              Architecture and technology <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <p className="mt-8 border-t border-line pt-5 text-xs text-muted">
          PosePilot AI · B.Tech CSE Major Project
        </p>
      </div>
    </footer>
  )
}
