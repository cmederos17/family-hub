'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { cn, getInitials } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/dashboard', icon: '🏠', label: 'Home' },
  { href: '/schedule', icon: '📅', label: 'Schedule' },
  { href: '/co-parenting', icon: '🔄', label: 'Custody', parentOnly: true },
  { href: '/circle', icon: '👥', label: 'My Circle', parentOnly: true },
  { href: '/babysitter', icon: '🧑‍🍼', label: 'Babysitter' },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { currentUser, logout, isParent } = useAuth()

  if (!currentUser) return null

  function handleLogout() {
    logout()
    router.push('/')
  }

  const visibleItems = NAV_ITEMS.filter((item) => !item.parentOnly || isParent)

  return (
    <aside className="hidden lg:flex flex-col w-60 bg-white border-r border-slate-200 min-h-screen p-4 gap-1 fixed left-0 top-0 bottom-0">
      {/* Brand */}
      <div className="flex items-center gap-2 px-3 py-2 mb-4">
        <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
          🏠
        </div>
        <span className="font-bold text-slate-900 text-lg">FamilyHub</span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 space-y-1">
        {visibleItems.map((item) => {
          const active = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                active
                  ? 'bg-violet-50 text-violet-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User profile */}
      <div className="border-t border-slate-100 pt-4 mt-2">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 cursor-pointer" onClick={handleLogout}>
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
            style={{ backgroundColor: currentUser.color }}
          >
            {getInitials(currentUser)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">
              {currentUser.firstName} {currentUser.lastName}
            </p>
            <p className="text-xs text-slate-500 capitalize">{currentUser.role}</p>
          </div>
          <span className="text-xs text-slate-400">Sign out</span>
        </div>
      </div>
    </aside>
  )
}
