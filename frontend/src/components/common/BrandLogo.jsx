import { ScanLine } from 'lucide-react'
import { Link } from 'react-router-dom'

export function BrandLogo({ showTagline = false }) {
  return (
    <Link to="/" className="group inline-flex shrink-0 items-center gap-2.5 rounded-lg">
      <span className="grid size-10 place-items-center rounded-xl bg-primary text-white shadow-sm transition group-hover:bg-primary-hover">
        <ScanLine className="size-6" aria-hidden="true" />
      </span>
      <span className="flex flex-col">
        <span className="text-lg font-bold tracking-tight text-ink">
          PosePilot <span className="text-primary">AI</span>
        </span>
        {showTagline && <span className="text-xs text-muted">Photography assistant</span>}
      </span>
    </Link>
  )
}
