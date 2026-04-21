'use client'

import { useState } from 'react'
import type { PrivacyLevel } from '@/types'
import { privacyLabel, privacyColor, cn } from '@/lib/utils'

const LEVELS: PrivacyLevel[] = ['shared', 'circle-only', 'private', 'unlocked']

const LEVEL_DESCRIPTIONS: Record<PrivacyLevel, string> = {
  shared: 'Visible to both parents and all circles',
  'circle-only': 'Visible to you and your circle only',
  private: 'Only you can see this',
  unlocked: 'Private but unlocked for specific people',
}

interface BadgeProps {
  level: PrivacyLevel
  className?: string
}

export function PrivacyBadge({ level, className }: BadgeProps) {
  const icons: Record<PrivacyLevel, string> = {
    shared: '🌐',
    'circle-only': '👥',
    private: '🔒',
    unlocked: '🔓',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full',
        privacyColor(level),
        className,
      )}
    >
      {icons[level]} {privacyLabel(level)}
    </span>
  )
}

interface ToggleProps {
  current: PrivacyLevel
  onChange: (level: PrivacyLevel) => void
}

export function PrivacyToggle({ current, onChange }: ToggleProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
      >
        <PrivacyBadge level={current} />
        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 mt-1 w-64 bg-white rounded-xl shadow-lg border border-slate-200 z-50 overflow-hidden">
          {LEVELS.map((level) => (
            <button
              key={level}
              onClick={() => { onChange(level); setOpen(false) }}
              className={cn(
                'w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors',
                current === level && 'bg-violet-50',
              )}
            >
              <PrivacyBadge level={level} />
              <span className="text-xs text-slate-500 mt-0.5">{LEVEL_DESCRIPTIONS[level]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
