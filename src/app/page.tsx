'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { USERS } from '@/lib/mock-data'

const DEMO_ACCOUNTS = [
  { id: 'sarah', label: 'Sarah (Mom)', subtitle: 'Parent — full access', color: '#e11d48', emoji: '👩' },
  { id: 'james', label: 'James (Dad)', subtitle: 'Parent — full access', color: '#0284c7', emoji: '👨' },
  { id: 'linda', label: 'Linda (Grandma)', subtitle: "Sarah's Circle", color: '#7c3aed', emoji: '👵' },
  { id: 'bob', label: 'Bob (Grandpa)', subtitle: "James's Circle", color: '#2563eb', emoji: '👴' },
  { id: 'meg', label: 'Meg (Aunt)', subtitle: "Sarah's Circle", color: '#db2777', emoji: '👩‍🦱' },
  { id: 'rosa', label: 'Rosa (Babysitter)', subtitle: 'Active session tonight', color: '#0d9488', emoji: '🧑‍🍼' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const router = useRouter()

  function handleLogin(userId: string) {
    login(userId)
    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-rose-50 flex flex-col items-center justify-center p-6">
      {/* Logo */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-violet-600 rounded-2xl shadow-lg mb-4">
          <span className="text-3xl">🏠</span>
        </div>
        <h1 className="text-3xl font-bold text-slate-900">FamilyHub</h1>
        <p className="text-slate-500 mt-1 text-sm">Child coordination for every kind of family</p>
      </div>

      {/* Demo notice */}
      <div className="w-full max-w-md bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6 text-center">
        <p className="text-amber-800 text-sm font-medium">
          Demo mode — tap any account to explore their view
        </p>
      </div>

      {/* Account cards */}
      <div className="w-full max-w-md space-y-2">
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.id}
            onClick={() => handleLogin(account.id)}
            className="w-full flex items-center gap-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-violet-300 transition-all text-left group"
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-xl flex-shrink-0"
              style={{ backgroundColor: account.color + '20', border: `2px solid ${account.color}40` }}
            >
              {account.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-900">{account.label}</p>
              <p className="text-sm text-slate-500">{account.subtitle}</p>
            </div>
            <svg
              className="w-5 h-5 text-slate-300 group-hover:text-violet-500 transition-colors"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        ))}
      </div>

      <p className="mt-8 text-xs text-slate-400 text-center">
        Each account sees a different view based on role and privacy settings
      </p>
    </div>
  )
}
