'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/dashboard', icon: '🏠', label: 'Home' },
  { href: '/schedule', icon: '📅', label: 'Schedule' },
  { href: '/co-parenting', icon: '🔄', label: 'Custody', parentOnly: true },
  { href: '/circle', icon: '👥', label: 'Circle', parentOnly: true },
  { href: '/babysitter', icon: '🧑‍🍼', label: 'Sitter' },
]

export function BottomNav() {
  const pathname = usePathname()
  const { currentUser, isParent } = useAuth()

  if (!currentUser) return null

  const visibleItems = NAV_ITEMS.filter((item) => !item.parentOnly || isParent)

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 safe-area-inset-bottom">
      <div className="flex items-center justify-around px-2 py-2">
        {visibleItems.map((item) => {
          const active = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors min-w-[56px]',
                active ? 'text-violet-700' : 'text-slate-400',
              )}
            >
              <span className={cn('text-xl', active && 'scale-110 transition-transform')}>{item.icon}</span>
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
