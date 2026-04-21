'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { format, parseISO } from 'date-fns'
import { useAuth } from '@/contexts/auth-context'
import { useFamily } from '@/contexts/family-context'
import { Sidebar } from '@/components/nav/sidebar'
import { BottomNav } from '@/components/nav/bottom-nav'
import { ChildCard } from '@/components/child/child-card'
import { formatSessionDuration, calculateSessionTotal, getChildById, cn } from '@/lib/utils'
import type { SessionMood } from '@/types'

const MOOD_OPTIONS: { value: SessionMood; label: string; emoji: string }[] = [
  { value: 'great', label: 'Great', emoji: '🌟' },
  { value: 'good', label: 'Good', emoji: '😊' },
  { value: 'okay', label: 'Okay', emoji: '😐' },
  { value: 'difficult', label: 'Difficult', emoji: '😰' },
]

const MOOD_COLORS: Record<SessionMood, string> = {
  great: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  good: 'bg-blue-100 text-blue-800 border-blue-300',
  okay: 'bg-amber-100 text-amber-800 border-amber-300',
  difficult: 'bg-red-100 text-red-800 border-red-300',
}

export default function BabysitterPage() {
  const { currentUser, isBabysitter, isParent } = useAuth()
  const { data, accessibleChildren, addSessionNote } = useFamily()
  const router = useRouter()
  const [noteText, setNoteText] = useState('')
  const [noteMood, setNoteMood] = useState<SessionMood>('good')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!currentUser) router.push('/')
  }, [currentUser, router])

  // Tick every minute to update duration
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000)
    return () => clearInterval(id)
  }, [])

  if (!currentUser) return null

  const session = isBabysitter
    ? data.sessions.find((s) => s.babysitterId === currentUser.id && s.status === 'active')
    : data.sessions.find((s) => s.status === 'active')

  const sitter = session ? data.users.find((u) => u.id === session.babysitterId) : null

  const sessionChildren = session
    ? session.childIds.map((id) => getChildById(data.children, id)).filter(Boolean)
    : []

  const duration = session?.actualStart ? formatSessionDuration(session.actualStart) : '0h 0m'
  const total =
    session?.actualStart && session.hourlyRate
      ? calculateSessionTotal(session.actualStart, session.actualEnd, session.hourlyRate)
      : 0

  const venmoLink = sitter?.venmoHandle
    ? `https://venmo.com/${sitter.venmoHandle.replace('@', '')}?txn=pay&amount=${total}&note=Babysitting+${format(new Date(), 'MMM+d')}`
    : null

  const zelleContact = sitter?.zelleContact

  if (!session) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        <main className="flex-1 lg:ml-60 pb-24 lg:pb-0 flex items-center justify-center">
          <div className="text-center text-slate-400 px-6">
            <p className="text-5xl mb-4">🧑‍🍼</p>
            <p className="text-xl font-semibold text-slate-700">No Active Session</p>
            <p className="mt-2">
              {isBabysitter
                ? 'You don\'t have an active session right now.'
                : 'No babysitter is currently active.'}
            </p>
          </div>
        </main>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 lg:ml-60 pb-24 lg:pb-0">
        {/* Header */}
        <div className="bg-teal-600 text-white px-6 py-6">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-teal-200 text-sm font-medium">Active Session</p>
                <h1 className="text-2xl font-bold">
                  {isBabysitter ? 'You\'re babysitting!' : `${sitter?.firstName} is babysitting`}
                </h1>
              </div>
              <div className="text-right">
                <p className="text-teal-200 text-xs">One-Time Code</p>
                <p className="font-mono text-3xl font-bold tracking-widest">{session.oneTimeCode}</p>
                <p className="text-teal-300 text-xs mt-0.5">
                  {session.codeStatus === 'active' ? '🟢 Active • geo-fenced' : '⛔ Expired'}
                </p>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-teal-700/50 rounded-xl p-3 text-center">
                <p className="text-teal-300 text-xs">Duration</p>
                <p className="text-xl font-bold">{duration}</p>
              </div>
              <div className="bg-teal-700/50 rounded-xl p-3 text-center">
                <p className="text-teal-300 text-xs">Rate</p>
                <p className="text-xl font-bold">${session.hourlyRate}/hr</p>
              </div>
              <div className="bg-teal-700/50 rounded-xl p-3 text-center">
                <p className="text-teal-300 text-xs">Total</p>
                <p className="text-xl font-bold">${total}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-6 py-6 space-y-8">

          {/* Children in session */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-3">In Your Care</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {sessionChildren.map((child) => child && (
                <ChildCard key={child.id} child={child} />
              ))}
            </div>
          </section>

          {/* Geofence status */}
          {session.geofenceLocation && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
              <span className="text-2xl">📍</span>
              <div>
                <p className="font-semibold text-emerald-900">Geofence Active</p>
                <p className="text-sm text-emerald-700">{session.geofenceLocation.name}</p>
                <p className="text-xs text-emerald-600">{session.geofenceLocation.address}</p>
                <p className="text-xs text-emerald-500 mt-1">
                  Code auto-expires when you leave this area ({session.geofenceRadius}m radius)
                </p>
              </div>
            </div>
          )}

          {/* Session notes */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-3">Session Notes</h2>

            {/* Existing notes */}
            <div className="space-y-3 mb-4">
              {session.notes.map((note) => (
                <div key={note.id} className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400">
                      {format(parseISO(note.timestamp), 'h:mm a')}
                    </span>
                    {note.mood && (
                      <span className={cn('text-xs px-2 py-0.5 rounded-full border font-medium', MOOD_COLORS[note.mood])}>
                        {MOOD_OPTIONS.find((m) => m.value === note.mood)?.emoji}{' '}
                        {MOOD_OPTIONS.find((m) => m.value === note.mood)?.label}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700">{note.content}</p>
                </div>
              ))}
            </div>

            {/* Add note (babysitters only) */}
            {isBabysitter && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                <p className="text-sm font-semibold text-slate-700">Add a note</p>
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="How's it going? Any updates for the parents..."
                  rows={3}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-300 resize-none"
                />
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs text-slate-500 mr-1">Mood:</p>
                  {MOOD_OPTIONS.map((mood) => (
                    <button
                      key={mood.value}
                      onClick={() => setNoteMood(mood.value)}
                      className={cn(
                        'text-xs px-3 py-1.5 rounded-full border font-medium transition-colors',
                        noteMood === mood.value ? MOOD_COLORS[mood.value] : 'border-slate-200 text-slate-500',
                      )}
                    >
                      {mood.emoji} {mood.label}
                    </button>
                  ))}
                </div>
                <button
                  disabled={!noteText.trim()}
                  onClick={() => {
                    if (noteText.trim() && session) {
                      addSessionNote(session.id, noteText.trim(), noteMood)
                      setNoteText('')
                    }
                  }}
                  className="w-full bg-violet-600 text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Save Note
                </button>
              </div>
            )}
          </section>

          {/* Payment section (parent view) */}
          {isParent && sitter && (
            <section>
              <h2 className="text-lg font-bold text-slate-900 mb-3">Pay {sitter.firstName}</h2>
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Session total</span>
                  <span className="text-2xl font-bold text-slate-900">${total}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {venmoLink && (
                    <a
                      href={venmoLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 bg-[#008CFF] text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity"
                    >
                      <span>💙</span> Venmo
                    </a>
                  )}
                  {zelleContact && (
                    <button className="flex items-center justify-center gap-2 bg-[#6D1ED4] text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity">
                      <span>⚡</span> Zelle
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-400 text-center">
                  Tap to open your payment app — amount pre-filled
                </p>
              </div>
            </section>
          )}
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
