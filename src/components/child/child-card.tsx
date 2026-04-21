'use client'

import Link from 'next/link'
import type { Child } from '@/types'
import { getChildAge } from '@/lib/utils'
import { SpecialNeedsBadge } from './special-needs-badge'

interface Props {
  child: Child
  compact?: boolean
}

export function ChildCard({ child, compact }: Props) {
  const age = getChildAge(child.dateOfBirth)

  if (compact) {
    return (
      <Link href={`/children/${child.id}`}>
        <div className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md hover:border-violet-200 transition-all cursor-pointer">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0 border-2"
              style={{ borderColor: child.favoriteColor ?? '#8b5cf6', backgroundColor: (child.favoriteColor ?? '#8b5cf6') + '15' }}
            >
              {child.emoji ?? '🧒'}
            </div>
            <div>
              <p className="font-semibold text-slate-900">{child.firstName}</p>
              <p className="text-sm text-slate-500">{age} yrs • {child.grade}</p>
            </div>
          </div>
          {child.specialNeeds.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {child.specialNeeds.map((need) => (
                <SpecialNeedsBadge key={need.id} need={need} compact />
              ))}
            </div>
          )}
        </div>
      </Link>
    )
  }

  return (
    <Link href={`/children/${child.id}`}>
      <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-lg hover:border-violet-200 transition-all cursor-pointer">
        {/* Header */}
        <div className="flex items-center gap-4 mb-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0 border-2"
            style={{ borderColor: child.favoriteColor ?? '#8b5cf6', backgroundColor: (child.favoriteColor ?? '#8b5cf6') + '15' }}
          >
            {child.emoji ?? '🧒'}
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">{child.firstName} {child.lastName}</h3>
            <p className="text-slate-500 text-sm">{age} years old • {child.grade} grade</p>
            <p className="text-slate-400 text-xs">{child.school}</p>
          </div>
        </div>

        {/* Special needs */}
        {child.specialNeeds.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {child.specialNeeds.map((need) => (
              <SpecialNeedsBadge key={need.id} need={need} compact />
            ))}
          </div>
        )}

        {/* Quick info */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-slate-50 rounded-lg p-2">
            <p className="text-xs text-slate-400 font-medium">Bedtime</p>
            <p className="text-slate-800 font-semibold">{child.bedtime}</p>
          </div>
          {child.allergies.length > 0 && (
            <div className="bg-red-50 rounded-lg p-2">
              <p className="text-xs text-red-400 font-medium">Allergies</p>
              <p className="text-red-800 font-semibold text-xs">{child.allergies.join(', ')}</p>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
