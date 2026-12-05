import { Bookmark, Camera, Compass, Home, Info, LayoutDashboard, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { usePoseLibrary } from '../../hooks/usePoseLibrary'
import { BrandLogo } from './BrandLogo'

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/studio', label: 'AI Studio', icon: Camera },
  { to: '/explore', label: 'Explore Poses', icon: Compass },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/about', label: 'About', icon: Info },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { savedPoseIds } = usePoseLibrary()

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-pastel-blue text-primary'
                    : 'text-muted hover:bg-canvas hover:text-slate-700'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {to === '/dashboard' && savedPoseIds.length > 0 && (
                <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-pastel-blue px-1.5 text-[11px] font-semibold text-primary ring-1 ring-sky-400/30">
                  {savedPoseIds.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/dashboard"
            className="hidden items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-2 text-xs xl:inline-flex font-medium text-slate-700 transition hover:border-line hover:bg-canvas hover:text-ink"
          >
            <Bookmark className="h-3.5 w-3.5 text-violet-800" />
            <span>Saved ({savedPoseIds.length})</span>
          </Link>
          <Link
            to="/studio"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-primary-hover"
          >
            <Camera className="h-4 w-4" />
            <span>Open Studio</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          className="inline-flex items-center justify-center rounded-lg border border-line bg-canvas p-2 text-slate-700 transition hover:bg-canvas hover:text-ink lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-surface px-4 py-4 lg:hidden">
          <nav id="mobile-navigation" className="flex flex-col gap-1.5" aria-label="Mobile">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-pastel-blue text-primary'
                      : 'text-slate-700 hover:bg-canvas hover:text-ink'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-violet-800" />
                  {label}
                </span>
                {to === '/dashboard' && savedPoseIds.length > 0 && (
                  <span className="rounded-full bg-pastel-blue px-2 py-0.5 text-xs font-semibold text-primary">
                    {savedPoseIds.length}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
