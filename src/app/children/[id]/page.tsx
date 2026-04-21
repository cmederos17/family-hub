'use client'

import { useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useFamily } from '@/contexts/family-context'
import { Sidebar } from '@/components/nav/sidebar'
import { BottomNav } from '@/components/nav/bottom-nav'
import { SpecialNeedsBadge } from '@/components/child/special-needs-badge'
import { EventCard } from '@/components/schedule/event-card'
import { getChildAge } from '@/lib/utils'

export default function ChildProfilePage() {
  const { currentUser } = useAuth()
  const { data, accessibleChildren, visibleEvents } = useFamily()
  const router = useRouter()
  const params = useParams()
  const childId = params.id as string

  useEffect(() => {
    if (!currentUser) router.push('/')
  }, [currentUser, router])

  if (!currentUser) return null

  const child = accessibleChildren.find((c) => c.id === childId)
  if (!child) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-500">Child not found or you don't have access.</p>
      </div>
    )
  }

  const childEvents = visibleEvents
    .filter((e) => e.childIds.includes(childId))
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())

  const age = getChildAge(child.dateOfBirth)

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 lg:ml-60 pb-24 lg:pb-0">
        {/* Hero */}
        <div
          className="px-6 pt-8 pb-10"
          style={{ background: `linear-gradient(135deg, ${child.favoriteColor ?? '#7c3aed'}20, ${child.favoriteColor ?? '#7c3aed'}05)` }}
        >
          <div className="max-w-3xl mx-auto">
            <button
              onClick={() => router.back()}
              className="text-sm text-slate-500 hover:text-slate-800 mb-4 flex items-center gap-1"
            >
              ← Back
            </button>
            <div className="flex items-center gap-5">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-5xl border-4"
                style={{ borderColor: child.favoriteColor ?? '#8b5cf6', background: (child.favoriteColor ?? '#8b5cf6') + '20' }}
              >
                {child.emoji ?? '🧒'}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">{child.firstName} {child.lastName}</h1>
                <p className="text-slate-600">{age} years old • {child.grade} grade • {child.school}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-6 py-6 space-y-8">

          {/* Special needs — show prominently */}
          {child.specialNeeds.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                <span>⚕️</span> Special Needs & Protocols
              </h2>
              <div className="space-y-3">
                {child.specialNeeds.map((need) => (
                  <SpecialNeedsBadge key={need.id} need={need} />
                ))}
              </div>
            </section>
          )}

          {/* Allergies & Medications */}
          {(child.allergies.length > 0 || child.medications.length > 0) && (
            <section>
              <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                <span>💊</span> Allergies & Medications
              </h2>
              <div className="space-y-3">
                {child.allergies.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-2">Allergies 🚫</p>
                    <div className="flex flex-wrap gap-2">
                      {child.allergies.map((a) => (
                        <span key={a} className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {child.medications.map((med, i) => (
                  <div key={i} className="bg-white border border-slate-200 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-slate-900">{med.name}</p>
                      <span className="text-sm font-medium text-violet-700 bg-violet-50 px-2 py-0.5 rounded-full">
                        {med.dosage}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{med.schedule}</p>
                    {med.instructions && (
                      <p className="text-xs text-slate-500 mt-2 italic">{med.instructions}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Special instructions */}
          {child.specialInstructions.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                <span>📋</span> Special Instructions
              </h2>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
                {child.specialInstructions.map((instr, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-amber-900">
                    <span className="text-amber-500 flex-shrink-0 mt-0.5">•</span>
                    <p>{instr}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Likes & Dislikes */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
              <span>💡</span> Personality
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide mb-2">Loves ❤️</p>
                <div className="flex flex-wrap gap-1.5">
                  {child.likes.map((like) => (
                    <span key={like} className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full text-sm">
                      {like}
                    </span>
                  ))}
                </div>
              </div>
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-rose-600 uppercase tracking-wide mb-2">Not a fan of 🙅</p>
                <div className="flex flex-wrap gap-1.5">
                  {child.dislikes.map((dislike) => (
                    <span key={dislike} className="bg-rose-100 text-rose-800 px-2.5 py-1 rounded-full text-sm">
                      {dislike}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Bedtime */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-center gap-3">
            <span className="text-3xl">🌙</span>
            <div>
              <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">Bedtime</p>
              <p className="text-2xl font-bold text-indigo-900">{child.bedtime}</p>
            </div>
          </div>

          {/* Upcoming events */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
              <span>📅</span> Upcoming Events
            </h2>
            {childEvents.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400">
                No upcoming events
              </div>
            ) : (
              <div className="space-y-3">
                {childEvents.slice(0, 5).map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    users={data.users}
                    children={data.children}
                    showDay
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
