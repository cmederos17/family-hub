import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/contexts/auth-context'
import { FamilyProvider } from '@/contexts/family-context'

export const metadata: Metadata = {
  title: 'FamilyHub',
  description: 'Child coordination for blended, divorced, and extended families',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <FamilyProvider>{children}</FamilyProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
