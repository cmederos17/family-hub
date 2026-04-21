'use client'

import type { FamilyEvent, User, Child } from '@/types'
import { formatEventTime, formatEventDay, EVENT_TYPE_ICONS, EVENT_TYPE_COLORS, cn, getUserById, getChildById } from '@/lib/utils'
import { PrivacyBadge } from '../privacy/privacy-toggle'
import { useAuth } from '@/contexts/auth-context'

interface Props {
  event: FamilyEvent
  users: User[]
  children: Child[]
  onAssignTransport?: (eventId: string) => void
  showDay?: boolean
}

export function EventCard({ event, users, children, onAssignTransport, showDay }: Props) {
  const { currentUser, isParent } = useAuth()
  const assignee = event.transport?.assignedToUserId
    ? getUserById(users, event.transport.assignedToUserId)
    : null
  const eventChildren = event.childIds.map((id) => getChildById(children, id)).filter(Boolean) as Child[]

  const colorClass = EVENT_TYPE_COLORS[event.type] ?? EVENT_TYPE_COLORS.other
  const icon = EVENT_TYPE_ICONS[event.type] ?? EVENT_TYPE_ICONS.other

  const transportStatusColor: Record<string, string> = {
    accepted: 'bg-emerald-100 text-emerald-700',
    pending: 'bg-amber-100 text-amber-700',
    unassigned: 'bg-red-100 text-red-700',
    denied: 'bg-red-100 text-red-700',
  }

  return (
    <div className={cn('border rounded-xl p-4 space-y-3', colorClass)}>
      {/* Day label */}
      {showDay && (
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
          {formatEventDay(event.startTime)}
        </p>
      )}

      {/* Title row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-xl flex-shrink-0">{icon}</span>
          <div className="min-w-0">
            <h4 className="font-semibold text-slate-900 truncate">{event.title}</h4>
            <p className="text-sm text-slate-500">{formatEventTime(event.startTime, event.endTime)}</p>
          </div>
        </div>
        {isParent && <PrivacyBadge level={event.privacy} />}
      </div>

      {/* Location */}
      {event.location && (
        <div className="flex items-center gap-1.5 text-sm text-slate-600">
          <span>📍</span>
          <span>{event.location.name}</span>
        </div>
      )}

      {/* Children involved */}
      {eventChildren.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {eventChildren.map((child) => (
            <span
              key={child.id}
              className="inline-flex items-center gap-1 text-xs bg-white/70 border border-white/80 rounded-full px-2 py-0.5 text-slate-700 font-medium"
            >
              {child.emoji} {child.firstName}
            </span>
          ))}
        </div>
      )}

      {/* Transport */}
      {event.transport && (
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-black/5">
          <div className="flex items-center gap-2">
            <span className="text-sm">🚗</span>
            {assignee ? (
              <span className="text-sm text-slate-700">
                {assignee.firstName}{' '}
                <span className={cn('text-xs px-1.5 py-0.5 rounded-full font-medium', transportStatusColor[event.transport.status])}>
                  {event.transport.status}
                </span>
              </span>
            ) : (
              <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', transportStatusColor['unassigned'])}>
                Unassigned
              </span>
            )}
          </div>
          {isParent && onAssignTransport && !assignee && (
            <button
              onClick={() => onAssignTransport(event.id)}
              className="text-xs font-semibold text-violet-600 hover:text-violet-800 underline"
            >
              Assign
            </button>
          )}
        </div>
      )}

      {/* Notes */}
      {event.notes && (
        <p className="text-xs text-slate-500 italic border-t border-black/5 pt-2">{event.notes}</p>
      )}
    </div>
  )
}
