import type { SpecialNeed } from '@/types'
import { SPECIAL_NEED_COLORS } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface Props {
  need: SpecialNeed
  compact?: boolean
}

const SEVERITY_ICON: Record<string, string> = {
  critical: '🚨',
  moderate: '⚠️',
  awareness: 'ℹ️',
}

export function SpecialNeedsBadge({ need, compact }: Props) {
  const colors = SPECIAL_NEED_COLORS[need.severity]

  if (compact) {
    return (
      <span
        title={need.label}
        className={cn(
          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border',
          colors.bg,
          colors.text,
          colors.border,
        )}
      >
        {SEVERITY_ICON[need.severity]} {need.label}
      </span>
    )
  }

  return (
    <div className={cn('rounded-xl border p-4', colors.bg, colors.border)}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{SEVERITY_ICON[need.severity]}</span>
        <span className={cn('font-semibold text-sm', colors.text)}>{need.label}</span>
      </div>
      <p className="text-sm text-slate-700 mb-3">{need.description}</p>
      {need.emergencyProtocol && (
        <div className="bg-white/70 rounded-lg p-3 border border-current/10">
          <p className={cn('text-xs font-semibold mb-1 uppercase tracking-wide', colors.text)}>
            Emergency Protocol
          </p>
          <p className="text-xs text-slate-700 leading-relaxed">{need.emergencyProtocol}</p>
        </div>
      )}
    </div>
  )
}
