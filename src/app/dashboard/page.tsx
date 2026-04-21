'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { useAuth } from '@/contexts/auth-context'
import { useFamily } from '@/contexts/family-context'
import { Sidebar } from '@/components/nav/sidebar'
import { BottomNav } from '@/components/nav/bottom-nav'
import { ChildCard } from '@/components/child/child-card'
import { EventCard } from '@/components/schedule/event-card'
import { cn, getChildById, getUserById } from '@/lib/utils'

export default function DashboardPage() {
  const { currentUser, isParent, isBabysitter } = useAuth()
  const { data, currentCustodyPeriod, currentCustodian, visibleEvents, conflicts, accessibleChildren } = useFamily()
  const router = useRouter()

  useEffect(() => {
    if (!currentUser) router.push('/')
  }, [currentUser, router])

  if (!currentUser) return null

  const todayEvents = visibleEvents
    .filter((e) => {
      const start = new Date(e.startTime)
      const today = new Date()
      return (
        start.getFullYear() === today.getFullYear() &&
        start.getMonth() === today.getMonth() &&
        start.getDate() === today.getDate()
      )
    })
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())

  const upcomingEvents = visibleEvents
    .filter((e) => new Date(e.startTime) > new Date())
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    .slice(0, 5)

  const activeSession = data.sessions.find(
    (s) => s.status === 'active' && (isBabysitter ? s.babysitterId === currentUser.id : true),
  )

  const isMomWeek = currentCustodyPeriod?.parentId === currentUser.id
  const isParentRelationshipSplit = data.parentRelationship.status !== 'together'

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <main className="flex-1 lg:ml-60 pb-24 lg:pb-0">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-5">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">{format(new Date(), 'EEEE, MMMM d')}</p>
                <h1 className="text-2xl font-bold text-slate-900">
                  Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
                  {currentUser.firstName}
                </h1>
              </div>

              {/* Custody indicator */}
              {isParentRelationshipSplit && currentCustodyPeriod && (
                <div
                  className={cn(
                    'flex flex-col items-end px-4 py-2 rounded-xl border',
                    isMomWeek
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : currentCustodyPeriod.parentId === 'james'
                      ? 'bg-sky-50 border-sky-200 text-sky-700'
                      : 'bg-violet-50 border-violet-200 text-violet-700',
                  )}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide opacity-70">Current Period</p>
                  <p className="font-bold text-sm">{currentCustodyPeriod.label}</p>
                  <p className="text-xs opacity-70">
                    Privacy: {currentCustodyPeriod.privacyDefault === 'private' ? '🔒 Private' : '🌐 Shared'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-6 py-6 space-y-8">

          {/* Conflict alerts */}
          {isParent && conflicts.length > 0 && (
            <div className="space-y-2">
              {conflicts.map((conflict, i) => {
                const conflictChildren = conflict.childIds.map((id) => getChildById(data.children, id)).filter(Boolean)
                return (
                  <div key={i} className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-start gap-3">
                    <span className="text-xl flex-shrink-0">⚠️</span>
                    <div>
                      <p className="font-semibold text-amber-900 text-sm">Schedule Conflict</p>
                      <p className="text-amber-800 text-sm">{conflict.message}</p>
                      <p className="text-amber-600 text-xs mt-1">
                        Affects: {conflictChildren.map((c) => c?.firstName).join(', ')}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Active babysitter session */}
          {activeSession && (
            <div className="bg-teal-50 border border-teal-200 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🧑‍🍼</span>
                  <div>
                    <p className="font-semibold text-teal-900">Active Sitter Session</p>
                    {(() => {
                      const sitter = getUserById(data.users, activeSession.babysitterId)
                      return <p className="text-sm text-teal-700">{sitter?.firstName} is with the kids</p>
                    })()}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-teal-600">One-time code</p>
                  <p className="font-mono text-2xl font-bold text-teal-800 tracking-widest">
                    {activeSession.oneTimeCode}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => router.push('/babysitter')}
                  className="flex-1 bg-teal-600 text-white text-sm font-semibold py-2 rounded-xl hover:bg-teal-700 transition-colors"
                >
                  View Session
                </button>
              </div>
            </div>
          )}

          {/* Children */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-3">
              {accessibleChildren.length === 1 ? 'Child' : 'Children'}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {accessibleChildren.map((child) => (
                <ChildCard key={child.id} child={child} compact />
              ))}
            </div>
          </section>

          {/* Today's schedule */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-slate-900">Today</h2>
              <button
                onClick={() => router.push('/schedule')}
                className="text-sm text-violet-600 font-medium hover:text-violet-800"
              >
                Full schedule →
              </button>
            </div>
            {todayEvents.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400">
                <p className="text-2xl mb-2">☀️</p>
                <p>Nothing scheduled today</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    users={data.users}
                    children={data.children}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Upcoming */}
          {upcomingEvents.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-slate-900 mb-3">Upcoming</h2>
              <div className="space-y-3">
                {upcomingEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    users={data.users}
                    children={data.children}
                    showDay
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
