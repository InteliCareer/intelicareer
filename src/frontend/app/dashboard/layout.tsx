'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { sessionEvents, useAuthStore } from '@/store/auth'
import { userApi } from '@/lib/api'
import { useProgress } from '@/lib/progress'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/progress/TopBar'
import Celebrate from '@/components/progress/Celebrate'
import MobileNav from '@/components/layout/MobileNav'
import { useQuery } from '@tanstack/react-query'
import { useLocaleStore, type Locale } from '@/lib/i18n'

// Shared shell for every signed-in page (other routes re-export this layout).
// Nothing that calls the API renders until a session exists: signed-out
// visitors go to login without a burst of unauthorized requests first.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [hasToken, setHasToken] = useState(false)
  useEffect(() => {
    const check = () => {
      const token = !!localStorage.getItem('accessToken')
      setHasToken(token)
      if (!token) router.replace('/login')
    }
    check()
    // Signing out takes the signed-in screens down at once, before the cache
    // is emptied, so nothing refetches without a session.
    sessionEvents.addEventListener('change', check)
    return () => sessionEvents.removeEventListener('change', check)
  }, [router])
  if (!hasToken) return <div className="h-screen bg-surface" />
  return <SignedInShell>{children}</SignedInShell>
}

function SignedInShell({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, setUser } = useAuthStore()
  const { data: progress } = useProgress()
  const setLocale = useLocaleStore((s) => s.setLocale)

  // The language saved on the profile wins over this device's last choice.
  const { data: me } = useQuery({ queryKey: ['user-profile'], queryFn: () => userApi.me().then((r) => r.data) })
  const savedLocale = me?.profile?.locale as Locale | undefined
  useEffect(() => { if (savedLocale) setLocale(savedLocale) }, [savedLocale, setLocale])

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      router.replace('/login')
      return
    }
    if (!isAuthenticated) {
      userApi.me()
        .then(({ data }) => setUser(data))
        .catch(() => router.replace('/login'))
    }
  }, [isAuthenticated, router, setUser])

  // New accounts build their plan first.
  useEffect(() => {
    if (progress && !progress.onboarded) router.replace('/onboarding')
  }, [progress, router, pathname])

  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <TopBar />
        {children}
      </main>
      <MobileNav />
      <Celebrate />
    </div>
  )
}
