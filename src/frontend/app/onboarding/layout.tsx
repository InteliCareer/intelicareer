'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  useEffect(() => {
    if (!localStorage.getItem('accessToken')) router.replace('/login')
  }, [router])
  return <div className="min-h-screen bg-surface">{children}</div>
}
