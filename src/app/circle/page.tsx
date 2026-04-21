'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useFamily } from '@/contexts/family-context'
import { Sidebar } from '@/components/nav/sidebar'
import { BottomNav } from '@/components/nav/bottom-nav'
import { getInitials, getChildById, cn } from '@/lib/utils'

export default function CirclePage() {
  const { currentUser, isParent } = useAuth()
  const { data } = useFamily()
  const router = useRouter()

  useEffect(() => {
    if (!currentUser) router.push('/')
    if (!isParent) router.push('/dashboard')
  }, [currentUser, isParent, router])

  if (!currentUser || !isParent) return null

  // Members in current user's circle
  const myCircle = data.users.filter(
    (u) => u.role === 'circle' && u.associatedParentId === currentUser.id,
  )
  const babysitters = data.users.filter((u) => u.role === 'babysitter')
  const activeGrants = data.accessGrants.filter(
    (g) => g.grantedByUserId === currentUser.id && g.status === 'active',
  )

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 lg:ml-60 pb-24 lg:pb-0">
        <div className="bg-white border-b border-slate-200 px-6 py-5">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">My Circle</h1>
              <p className="text-slate-500 text-sm mt-0.5">People who can see your family's info</p>
            </div>
            <button className="bg-violet-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-violet-700 transition-colors">
              + Invite
            </button>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-6 py-6 space-y-8">

          {/* Family circle */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-3">Extended Family</h2>
            {myCircle.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400">
                No circle members yet — invite grandparents, aunts, uncles
              </div>
            ) : (
              <div className="space-y-2">
                {myCircle.map((member) => {
                  const memberChildren = (member.accessibleChildIds ?? []).map((id) =>
                    getChildById(data.children, id),
                  ).filter(Boolean)

                  return (
                    <div key={member.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4">
                      <div
                        className="w-11 h-11 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0"
                        style={{ backgroundColor: member.color }}
                      >
                        {getInitials(member)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900">{member.firstName} {member.lastName}</p>
                        <p className="text-sm text-slate-500">{member.email}</p>
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {memberChildren.map((c) => (
                            <span key={c!.id} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                              {c!.emoji} {c!.firstName}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                          Active
                        </span>
                        <button className="text-xs text-slate-400 hover:text-red-500 transition-colors">
                          Remove
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Babysitters */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-3">Babysitters & Nannies</h2>
            <div className="space-y-2">
              {babysitters.map((sitter) => {
                const activeSession = data.sessions.find(
                  (s) => s.babysitterId === sitter.id && s.status === 'active',
                )
                const grant = data.accessGrants.find(
                  (g) => g.grantedToEmail === sitter.email && g.status === 'active',
                )

                return (
                  <div key={sitter.id} className="bg-white border border-slate-200 rounded-xl p-4">
                    <div className="flex items-center gap-4">
                      <div
                        className="w-11 h-11 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0"
                        style={{ backgroundColor: sitter.color }}
                      >
                        {getInitials(sitter)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-900">{sitter.firstName} {sitter.lastName}</p>
                          {activeSession && (
                            <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-semibold animate-pulse">
                              Active now
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-500">{sitter.email}</p>
                        {sitter.venmoHandle && (
                          <p className="text-xs text-slate-400">{sitter.venmoHandle}</p>
                        )}
                      </div>
                    </div>

                    {/* One-time code */}
                    {grant && (
                      <div className="mt-3 bg-teal-50 border border-teal-200 rounded-xl p-3 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold text-teal-600">One-Time Code</p>
                          <p className="font-mono text-2xl font-bold text-teal-800 tracking-widest">
                            {grant.code}
                          </p>
                          <p className="text-xs text-teal-600">
                            🔒 Geo-fenced to {grant.geofenceLocation?.name} •{' '}
                            Auto-expires on departure
                          </p>
                        </div>
                        <button className="text-xs text-red-500 hover:text-red-700 font-semibold">
                          Revoke
                        </button>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 mt-3">
                      <button className="flex-1 text-sm bg-slate-100 text-slate-700 py-2 rounded-xl hover:bg-slate-200 transition-colors font-medium">
                        Generate Code
                      </button>
                      <button
                        onClick={() => router.push('/babysitter')}
                        className="flex-1 text-sm bg-violet-50 text-violet-700 py-2 rounded-xl hover:bg-violet-100 transition-colors font-medium"
                      >
                        View Session
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Info card */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
            <p className="font-semibold mb-1">How Circle Access Works</p>
            <ul className="space-y-1 text-blue-700">
              <li>• Your circle sees what you choose to share — not what the other parent shares</li>
              <li>• Babysitters get one-time geo-fenced codes that expire when they leave</li>
              <li>• You can unlock specific private events for individuals at any time</li>
            </ul>
          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
