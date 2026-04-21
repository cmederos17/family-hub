'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { format, parseISO } from 'date-fns'
import { useAuth } from '@/contexts/auth-context'
import { useFamily } from '@/contexts/family-context'
import { Sidebar } from '@/components/nav/sidebar'
import { BottomNav } from '@/components/nav/bottom-nav'
import { getUserById, cn } from '@/lib/utils'

export default function CoParentingPage() {
  const { currentUser, isParent } = useAuth()
  const { data, currentCustodyPeriod, currentCustodian, updateCustodyPrivacy } = useFamily()
  const router = useRouter()

  useEffect(() => {
    if (!currentUser) router.push('/')
    if (!isParent) router.push('/dashboard')
  }, [currentUser, isParent, router])

  if (!currentUser || !isParent) return null

  const { parentRelationship, custodySchedule, users } = data
  const isTogetherFamily = parentRelationship.status === 'together'

  const otherParentId =
    parentRelationship.parent1Id === currentUser.id
      ? parentRelationship.parent2Id
      : parentRelationship.parent1Id
  const otherParent = getUserById(users, otherParentId)
  const parent1 = getUserById(users, parentRelationship.parent1Id)
  const parent2 = getUserById(users, parentRelationship.parent2Id)

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 lg:ml-60 pb-24 lg:pb-0">
        <div className="bg-white border-b border-slate-200 px-6 py-5">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-900">Co-Parenting</h1>
            <p className="text-slate-500 text-sm mt-0.5">Custody schedule and privacy controls</p>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-6 py-6 space-y-8">

          {/* Relationship status */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-3">Family Status</h2>
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-5">
              <div className="flex items-center gap-2">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  style={{ backgroundColor: parent1?.color }}
                >
                  {parent1?.firstName[0]}
                </div>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  style={{ backgroundColor: parent2?.color }}
                >
                  {parent2?.firstName[0]}
                </div>
              </div>
              <div>
                <p className="font-semibold text-slate-900">
                  {parent1?.firstName} & {parent2?.firstName}
                </p>
                <span
                  className={cn(
                    'text-xs font-semibold px-2 py-0.5 rounded-full capitalize',
                    isTogetherFamily
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700',
                  )}
                >
                  {parentRelationship.status}
                </span>
              </div>
            </div>
          </section>

          {/* Current custody period */}
          {!isTogetherFamily && currentCustodyPeriod && (
            <section>
              <h2 className="text-lg font-bold text-slate-900 mb-3">Current Period</h2>
              <div
                className={cn(
                  'rounded-2xl p-5 border',
                  currentCustodyPeriod.parentId === currentUser.id
                    ? 'bg-violet-50 border-violet-200'
                    : 'bg-slate-50 border-slate-200',
                )}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xl font-bold text-slate-900">{currentCustodyPeriod.label}</p>
                    <p className="text-sm text-slate-500">
                      {format(parseISO(currentCustodyPeriod.startDate), 'MMM d')} –{' '}
                      {format(parseISO(currentCustodyPeriod.endDate), 'MMM d, yyyy')}
                    </p>
                  </div>
                  {currentCustodyPeriod.parentId === currentUser.id && (
                    <span className="bg-violet-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Your Week
                    </span>
                  )}
                </div>

                {/* Privacy control for this period */}
                {currentCustodyPeriod.parentId === currentUser.id && (
                  <div className="mt-4 border-t border-black/5 pt-4">
                    <p className="text-sm font-semibold text-slate-700 mb-2">
                      Default privacy for your week:
                    </p>
                    <div className="flex gap-2">
                      {(['shared', 'private'] as const).map((level) => (
                        <button
                          key={level}
                          onClick={() => updateCustodyPrivacy(currentCustodyPeriod.id, level)}
                          className={cn(
                            'flex-1 py-2 rounded-xl text-sm font-semibold border transition-colors',
                            currentCustodyPeriod.privacyDefault === level
                              ? level === 'shared'
                                ? 'bg-emerald-500 text-white border-emerald-500'
                                : 'bg-slate-800 text-white border-slate-800'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300',
                          )}
                        >
                          {level === 'shared' ? '🌐 Shared' : '🔒 Private'}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-slate-400 mt-2">
                      {currentCustodyPeriod.privacyDefault === 'private'
                        ? "Your schedule is private. Other parent's circle won't see your events unless you unlock them."
                        : "Your schedule is shared with both families. Toggle individual events to private if needed."}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Full custody schedule */}
          {!isTogetherFamily && (
            <section>
              <h2 className="text-lg font-bold text-slate-900 mb-3">
                Schedule — {custodySchedule.pattern.replace(/-/g, ' ')}
              </h2>
              <div className="space-y-2">
                {custodySchedule.periods.map((period) => {
                  const parentUser = getUserById(users, period.parentId)
                  const isCurrent = period.id === currentCustodyPeriod?.id
                  return (
                    <div
                      key={period.id}
                      className={cn(
                        'bg-white border rounded-xl p-4 flex items-center gap-4',
                        isCurrent ? 'border-violet-300 shadow-sm' : 'border-slate-200',
                      )}
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
                        style={{ backgroundColor: parentUser?.color }}
                      >
                        {parentUser?.firstName[0]}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{period.label}</p>
                        <p className="text-sm text-slate-500">
                          {format(parseISO(period.startDate), 'MMM d')} –{' '}
                          {format(parseISO(period.endDate), 'MMM d')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          'text-xs px-2 py-0.5 rounded-full font-medium',
                          period.privacyDefault === 'shared'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600',
                        )}>
                          {period.privacyDefault === 'shared' ? '🌐 Shared' : '🔒 Private'}
                        </span>
                        {isCurrent && (
                          <span className="text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full">
                            Now
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* Together family — simplified view */}
          {isTogetherFamily && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
              <p className="text-3xl mb-2">🏠</p>
              <p className="font-semibold text-emerald-900">Together Family</p>
              <p className="text-sm text-emerald-700 mt-1">
                All schedules are shared by default. Privacy controls are available per-event on the schedule page.
              </p>
            </div>
          )}
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
