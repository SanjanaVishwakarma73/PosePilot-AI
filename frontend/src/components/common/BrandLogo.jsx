import { Link } from 'react-router-dom'

export function BrandLogo({ showTagline = false }) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-3 focus:outline-none"
    >
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/30 bg-gradient-to-br from-violet-600/25 via-zinc-900 to-sky-500/25 shadow-lg shadow-violet-950/40 transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path
            d="M7 12V8.5C7 7.67 7.67 7 8.5 7H12M24 7H27.5C28.33 7 29 7.67 29 8.5V12M29 24V27.5C29 28.33 28.33 29 27.5 29H24M12 29H8.5C7.67 29 7 28.33 7 27.5V24"
            stroke="url(#posepilot-logo-grad)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="18" cy="12" r="2.6" fill="#a78bfa" />
          <path
            d="M13 18.5L18 16L23 18.5M18 16V22.5M18 22.5L14.5 26.5M18 22.5L21.5 26.5"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient
              id="posepilot-logo-grad"
              x1="7"
              y1="7"
              x2="29"
              y2="29"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#a78bfa" />
              <stop offset="1" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="text-base font-bold tracking-tight text-white">
          PosePilot{' '}
          <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
            AI
          </span>
        </span>
        {showTagline && (
          <span className="text-[11px] text-zinc-400">
            Personal Photography Assistant
          </span>
        )}
      </div>
    </Link>
  )
}
