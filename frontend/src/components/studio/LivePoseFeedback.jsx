import { AlertTriangle, CheckCircle2, Info, MessageSquareText } from 'lucide-react'

const TONE_STYLES = {
  positive: {
    container: 'border-emerald-500/25 bg-pastel-mint text-emerald-800',
    icon: CheckCircle2,
    iconColor: 'text-emerald-800',
  },
  warning: {
    container: 'border-amber-500/25 bg-pastel-yellow text-amber-800',
    icon: AlertTriangle,
    iconColor: 'text-amber-800',
  },
  info: {
    container: 'border-sky-500/25 bg-pastel-blue text-primary',
    icon: Info,
    iconColor: 'text-primary',
  },
  neutral: {
    container: 'border-line bg-canvas text-slate-700',
    icon: Info,
    iconColor: 'text-muted',
  },
}

export function LivePoseFeedback({ feedback }) {
  const items = Array.isArray(feedback) && feedback.length > 0 ? feedback : []

  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <MessageSquareText className="h-4 w-4 text-primary" />
          <span>Real-Time Feedback</span>
        </div>
        <span className="rounded-full border border-sky-500/25 bg-pastel-blue px-2.5 py-0.5 text-[11px] font-medium text-primary">
          Live Geometry
        </span>
      </div>

      <ul className="mt-3 space-y-2">
        {items.map((item) => {
          const style = TONE_STYLES[item.tone] || TONE_STYLES.neutral
          const Icon = style.icon
          return (
            <li
              key={item.id}
              className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-xs leading-relaxed ${style.container}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
              <span>{item.message}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
