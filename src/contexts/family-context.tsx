'use client'

import { createContext, useContext, useState, ReactNode, useMemo } from 'react'
import { isWithinInterval, parseISO } from 'date-fns'
import type { FamilyData, FamilyEvent, Child, User, CustodyPeriod, PrivacyLevel, SessionMood } from '@/types'
import { FAMILY_DATA } from '@/lib/mock-data'
import { canUserSeeEvent, detectConflicts } from '@/lib/utils'
import { useAuth } from './auth-context'

interface FamilyContextValue {
  data: FamilyData
  currentCustodyPeriod: CustodyPeriod | undefined
  currentCustodian: User | undefined
  visibleEvents: FamilyEvent[]
  conflicts: ReturnType<typeof detectConflicts>
  accessibleChildren: Child[]
  updateEventPrivacy: (eventId: string, privacy: PrivacyLevel) => void
  unlockEventForUser: (eventId: string, userId: string) => void
  updateCustodyPrivacy: (periodId: string, privacy: 'private' | 'shared') => void
  addSessionNote: (sessionId: string, content: string, mood: SessionMood) => void
}

const FamilyContext = createContext<FamilyContextValue | null>(null)

export function FamilyProvider({ children: reactChildren }: { children: ReactNode }) {
  const { currentUser } = useAuth()
  const [data, setData] = useState<FamilyData>(FAMILY_DATA)

  const currentCustodyPeriod = useMemo(() => {
    const now = new Date()
    return data.custodySchedule.periods.find((p) => {
      try {
        return isWithinInterval(now, {
          start: parseISO(p.startDate),
          end: parseISO(p.endDate),
        })
      } catch {
        return false
      }
    })
  }, [data.custodySchedule.periods])

  const currentCustodian = useMemo(
    () => data.users.find((u) => u.id === currentCustodyPeriod?.parentId),
    [data.users, currentCustodyPeriod],
  )

  const accessibleChildren = useMemo(() => {
    if (!currentUser) return []
    if (currentUser.role === 'parent') return data.children
    return data.children.filter((c) =>
      currentUser.accessibleChildIds?.includes(c.id),
    )
  }, [currentUser, data.children])

  const visibleEvents = useMemo(() => {
    if (!currentUser) return []
    return data.events.filter((e) =>
      canUserSeeEvent(e, currentUser, currentCustodyPeriod),
    )
  }, [currentUser, data.events, currentCustodyPeriod])

  const conflicts = useMemo(() => detectConflicts(visibleEvents), [visibleEvents])

  function updateEventPrivacy(eventId: string, privacy: PrivacyLevel) {
    setData((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === eventId ? { ...e, privacy } : e)),
    }))
  }

  function unlockEventForUser(eventId: string, userId: string) {
    setData((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === eventId
          ? { ...e, unlockedForUserIds: [...new Set([...e.unlockedForUserIds, userId])] }
          : e,
      ),
    }))
  }

  function updateCustodyPrivacy(periodId: string, privacy: 'private' | 'shared') {
    setData((prev) => ({
      ...prev,
      custodySchedule: {
        ...prev.custodySchedule,
        periods: prev.custodySchedule.periods.map((p) =>
          p.id === periodId ? { ...p, privacyDefault: privacy } : p,
        ),
      },
    }))
  }

  function addSessionNote(sessionId: string, content: string, mood: SessionMood) {
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              notes: [
                ...s.notes,
                {
                  id: `note-${Date.now()}`,
                  timestamp: new Date().toISOString(),
                  content,
                  mood,
                },
              ],
            }
          : s,
      ),
    }))
  }

  return (
    <FamilyContext.Provider
      value={{
        data,
        currentCustodyPeriod,
        currentCustodian,
        visibleEvents,
        conflicts,
        accessibleChildren,
        updateEventPrivacy,
        unlockEventForUser,
        updateCustodyPrivacy,
        addSessionNote,
      }}
    >
      {reactChildren}
    </FamilyContext.Provider>
  )
}

export function useFamily() {
  const ctx = useContext(FamilyContext)
  if (!ctx) throw new Error('useFamily must be used within FamilyProvider')
  return ctx
}
