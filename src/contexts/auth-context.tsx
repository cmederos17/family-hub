'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import type { User } from '@/types'
import { USERS } from '@/lib/mock-data'

interface AuthContextValue {
  currentUser: User | null
  login: (userId: string) => void
  logout: () => void
  isParent: boolean
  isBabysitter: boolean
  isCircle: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)

  function login(userId: string) {
    const user = USERS.find((u) => u.id === userId) ?? null
    setCurrentUser(user)
  }

  function logout() {
    setCurrentUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        logout,
        isParent: currentUser?.role === 'parent',
        isBabysitter: currentUser?.role === 'babysitter',
        isCircle: currentUser?.role === 'circle',
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
