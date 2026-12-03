import { AlertTriangle, CheckCircle2, Info, MessageSquareText } from 'lucide-react'

const TONE_STYLES = {
  positive: {
    container: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-100',
    icon: CheckCircle2,
    iconColor: 'text-emerald-400',
  },
  warning: {
    container: 'border-amber-500/25 bg-amber-500/10 text-amber-100',
    icon: AlertTriangle,
    iconColor: 'text-amber-400',
  },
  info: {
    container: 'border-sky-500/25 bg-sky-500/10 text-sky-100',
    icon: Info,
    iconColor: 'text-sky-400',
  },
  neutral: {
    container: 'border-white/10 bg-black/25 text-zinc-300',
    icon: Info,
    iconColor: 'text-zinc-400',
  },
}

export function LivePoseFeedback({ feedback }) {
  const items = Array.isArray(feedback) && feedback.length > 0 ? feedback : []

  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <MessageSquareText className="h-4 w-4 text-sky-400" />
          <span>Real-Time Feedback</span>
        </div>
        <span className="rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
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
