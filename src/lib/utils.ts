import { format, isToday, isTomorrow, parseISO, differenceInMinutes, differenceInHours } from 'date-fns'
import type { User, Child, FamilyEvent, CustodyPeriod, PrivacyLevel } from '@/types'

export function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(' ')
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

export function formatEventTime(isoStart: string, isoEnd: string): string {
  const start = parseISO(isoStart)
  const end = parseISO(isoEnd)
  return `${format(start, 'h:mm a')} – ${format(end, 'h:mm a')}`
}

export function formatEventDay(iso: string): string {
  const d = parseISO(iso)
  if (isToday(d)) return 'Today'
  if (isTomorrow(d)) return 'Tomorrow'
  return format(d, 'EEEE, MMM d')
}

export function getChildAge(dateOfBirth: string): number {
  const today = new Date()
  const dob = parseISO(dateOfBirth)
  let age = today.getFullYear() - dob.getFullYear()
  const m = today.getMonth() - dob.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--
  return age
}

export function formatSessionDuration(startIso?: string): string {
  if (!startIso) return '0h 0m'
  const mins = differenceInMinutes(new Date(), parseISO(startIso))
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${h}h ${m}m`
}

export function calculateSessionTotal(startIso: string, endIso: string | undefined, rate: number): number {
  const end = endIso ? parseISO(endIso) : new Date()
  const hours = differenceInHours(end, parseISO(startIso), { roundingMethod: 'ceil' })
  return Math.max(hours, 1) * rate
}

// ─── Privacy helpers ──────────────────────────────────────────────────────────

export function canUserSeeEvent(
  event: FamilyEvent,
  currentUser: User,
  currentCustodyPeriod?: CustodyPeriod,
): boolean {
  if (currentUser.role === 'parent') {
    // parents always see events they created
    if (event.createdByUserId === currentUser.id) return true
    // shared events visible to all parents
    if (event.privacy === 'shared') return true
    // unlocked events visible if user is in the unlock list
    if (event.privacy === 'unlocked' && event.unlockedForUserIds.includes(currentUser.id)) return true
    // private → only creator sees it
    return false
  }

  if (currentUser.role === 'circle') {
    // circle member sees what their associated parent sees, filtered by their children
    const assocParentId = currentUser.associatedParentId
    if (!assocParentId) return false
    // if event is shared and involves their accessible children
    if (event.privacy === 'shared') {
      return event.childIds.some((cid) => currentUser.accessibleChildIds?.includes(cid))
    }
    // if creator is their parent and it's circle-only
    if (event.privacy === 'circle-only' && event.createdByUserId === assocParentId) return true
    // explicitly unlocked for this circle member
    if (event.unlockedForUserIds.includes(currentUser.id)) return true
    return false
  }

  if (currentUser.role === 'babysitter') {
    // babysitters only see events for their accessible children, and only shared ones
    return (
      event.privacy === 'shared' &&
      event.childIds.some((cid) => currentUser.accessibleChildIds?.includes(cid))
    )
  }

  return false
}

export function privacyLabel(level: PrivacyLevel): string {
  const map: Record<PrivacyLevel, string> = {
    shared: 'Shared',
    private: 'Private',
    'circle-only': 'My Circle',
    unlocked: 'Unlocked',
  }
  return map[level]
}

export function privacyColor(level: PrivacyLevel): string {
  const map: Record<PrivacyLevel, string> = {
    shared: 'text-emerald-600 bg-emerald-50',
    private: 'text-slate-600 bg-slate-100',
    'circle-only': 'text-violet-600 bg-violet-50',
    unlocked: 'text-amber-600 bg-amber-50',
  }
  return map[level]
}

// ─── Name helpers ─────────────────────────────────────────────────────────────

export function getFullName(user: User): string {
  return `${user.firstName} ${user.lastName}`
}

export function getInitials(user: User): string {
  return `${user.firstName[0]}${user.lastName[0]}`
}

export function getUserById(users: User[], id: string): User | undefined {
  return users.find((u) => u.id === id)
}

export function getChildById(children: Child[], id: string): Child | undefined {
  return children.find((c) => c.id === id)
}

// ─── Event type helpers ───────────────────────────────────────────────────────

export const EVENT_TYPE_ICONS: Record<string, string> = {
  activity: '🎯',
  appointment: '🏥',
  school: '🏫',
  pickup: '🚗',
  dropoff: '📍',
  practice: '⚾',
  other: '📌',
}

export const EVENT_TYPE_COLORS: Record<string, string> = {
  activity: 'bg-blue-50 border-blue-200',
  appointment: 'bg-red-50 border-red-200',
  school: 'bg-yellow-50 border-yellow-200',
  pickup: 'bg-green-50 border-green-200',
  dropoff: 'bg-indigo-50 border-indigo-200',
  practice: 'bg-orange-50 border-orange-200',
  other: 'bg-slate-50 border-slate-200',
}

// ─── Special needs ────────────────────────────────────────────────────────────

export const SPECIAL_NEED_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  critical: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  moderate: { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
  awareness: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
}

// ─── Conflict detection ───────────────────────────────────────────────────────

export function detectConflicts(events: FamilyEvent[]) {
  const conflicts = []
  for (let i = 0; i < events.length; i++) {
    for (let j = i + 1; j < events.length; j++) {
      const a = events[i]
      const b = events[j]
      const overlap = a.childIds.some((id) => b.childIds.includes(id))
      if (!overlap) continue
      const aStart = new Date(a.startTime).getTime()
      const aEnd = new Date(a.endTime).getTime()
      const bStart = new Date(b.startTime).getTime()
      const bEnd = new Date(b.endTime).getTime()
      if (aStart < bEnd && bStart < aEnd) {
        const sharedChildren = a.childIds.filter((id) => b.childIds.includes(id))
        conflicts.push({
          eventIds: [a.id, b.id] as [string, string],
          childIds: sharedChildren,
          type: 'overlap' as const,
          message: `Schedule overlap — multiple adults may be needed.`,
        })
      }
    }
  }
  return conflicts
}
