'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { format, parseISO, startOfDay, isSameDay } from 'date-fns'
import { useAuth } from '@/contexts/auth-context'
import { useFamily } from '@/contexts/family-context'
import { Sidebar } from '@/components/nav/sidebar'
import { BottomNav } from '@/components/nav/bottom-nav'
import { EventCard } from '@/components/schedule/event-card'
import { PrivacyToggle } from '@/components/privacy/privacy-toggle'
import type { PrivacyLevel } from '@/types'

const AI_MOCK_SUGGESTION =
  'Pick up Emma & Oliver at Lincoln Elementary (3:15 PM) → Drop Oliver at speech therapy — Dr. Martinez (4:00 PM) → Return for Oliver pickup (5:00 PM) → Drop both at home → Emma softball game pickup (Riverside Park, 9:00 PM)'

export default function SchedulePage() {
  const { currentUser, isParent } = useAuth()
  const { data, visibleEvents, conflicts, updateEventPrivacy } = useFamily()
  const router = useRouter()
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState(false)

  useEffect(() => {
    if (!currentUser) router.push('/')
  }, [currentUser, router])

  if (!currentUser) return null

  // Group events by day
  const eventsByDay = visibleEvents.reduce<Record<string, typeof visibleEvents>>((acc, event) => {
    const day = startOfDay(parseISO(event.startTime)).toISOString()
    if (!acc[day]) acc[day] = []
    acc[day].push(event)
    return acc
  }, {})

  const sortedDays = Object.keys(eventsByDay).sort()

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 lg:ml-60 pb-24 lg:pb-0">
        <div className="bg-white border-b border-slate-200 px-6 py-5">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-900">Schedule</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {visibleEvents.length} event{visibleEvents.length !== 1 && 's'} visible to you
            </p>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-6 py-6 space-y-8">

          {/* Conflicts */}
          {isParent && conflicts.length > 0 && (
            <div className="space-y-2">
              {conflicts.map((conflict, i) => (
                <div key={i} className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-start gap-3">
                  <span className="text-xl">⚠️</span>
                  <div>
                    <p className="font-semibold text-amber-900 text-sm">Schedule Conflict Detected</p>
                    <p className="text-amber-800 text-sm">{conflict.message}</p>
                    <button
                      onClick={() => {
                        setAiLoading(true)
                        // TODO: replace with real AI call
                        setTimeout(() => { setAiSuggestion(AI_MOCK_SUGGESTION); setAiLoading(false) }, 1200)
                      }}
                      className="text-xs text-violet-700 font-semibold mt-2 hover:underline"
                    >
                      {aiLoading ? '⏳ Thinking...' : '🤖 Ask AI to optimize routing'}
                    </button>
                    {aiSuggestion && (
                      <div className="mt-3 bg-violet-50 border border-violet-200 rounded-xl p-3">
                        <p className="text-xs font-semibold text-violet-700 mb-1">AI Routing Suggestion</p>
                        <p className="text-xs text-violet-900 leading-relaxed">{aiSuggestion}</p>
                        <button
                          onClick={() => setAiSuggestion(null)}
                          className="text-xs text-slate-400 mt-2 hover:text-slate-600"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Events by day */}
          {sortedDays.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-400">
              <p className="text-4xl mb-3">📅</p>
              <p className="font-medium">No events to show</p>
              <p className="text-sm mt-1">Events will appear based on your access and privacy settings</p>
            </div>
          ) : (
            sortedDays.map((day) => {
              const dayDate = parseISO(day)
              const isToday = isSameDay(dayDate, new Date())
              const events = eventsByDay[day].sort(
                (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
              )

              return (
                <section key={day}>
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${isToday ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                    >
                      {isToday ? 'Today' : format(dayDate, 'EEEE')}
                    </div>
                    <span className="text-sm text-slate-400">{format(dayDate, 'MMMM d')}</span>
                  </div>
                  <div className="space-y-3">
                    {events.map((event) => (
                      <div key={event.id}>
                        <EventCard
                          event={event}
                          users={data.users}
                          children={data.children}
                        />
                        {isParent && event.createdByUserId === currentUser.id && (
                          <div className="mt-1.5 flex justify-end">
                            <PrivacyToggle
                              current={event.privacy}
                              onChange={(level: PrivacyLevel) => updateEventPrivacy(event.id, level)}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )
            })
          )}
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
