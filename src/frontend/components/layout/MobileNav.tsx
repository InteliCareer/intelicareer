'use client'

import Link from 'next/link'
import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { BarChart3, Briefcase, Home, LogOut, Map, Menu, Rocket, TrendingUp, UserRound, X } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'

const tabs = [
  { label: 'Home', href: '/dashboard', icon: Home },
  { label: 'Roadmaps', href: '/roadmaps', icon: Map },
  { label: 'Apps', href: '/tracker', icon: Briefcase },
  { label: 'Jobs', href: '/auto-apply', icon: Rocket },
]

const more = [
  { label: 'Profile', href: '/profile', icon: UserRound },
  { label: 'Market', href: '/market', icon: TrendingUp },
  { label: 'Insights', href: '/insights', icon: BarChart3 },
]

// Below md the sidebar gives way to a bottom tab bar within thumb reach.
export default function MobileNav() {
  const pathname = usePathname()
  const router = useRouter()
  const { logout } = useAuthStore()
  const [open, setOpen] = useState(false)
  const { t } = useT()
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')
  const moreActive = more.some((m) => isActive(m.href))

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-ink/25" />
          <nav
            aria-label={t('More')}
            className="absolute inset-x-3 bottom-24 animate-rise rounded-3xl border-2 border-surface-border bg-white p-2 shadow-lift"
            onClick={(e) => e.stopPropagation()}
          >
            {more.map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href} onClick={() => setOpen(false)}
                className={cn('flex items-center gap-3 rounded-2xl px-4 py-3 font-extrabold', isActive(href) ? 'bg-brand-50 text-brand-700' : 'text-gray-700')}>
                <Icon className="h-5 w-5" strokeWidth={2.4} /> {t(label)}
              </Link>
            ))}
            <button onClick={() => { logout(); router.push('/login') }}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 font-extrabold text-coral-700">
              <LogOut className="h-5 w-5" strokeWidth={2.4} /> {t('Sign out')}
            </button>
          </nav>
        </div>
      )}
      <nav aria-label={t('Main')} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t-2 border-surface-border bg-surface/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        {tabs.map(({ label, href, icon: Icon }) => (
          <Link key={href} href={href} aria-current={isActive(href) ? 'page' : undefined}
            className={cn('flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-extrabold', isActive(href) ? 'text-brand-600' : 'text-gray-500')}>
            <span className={cn('grid h-8 w-12 place-items-center rounded-xl', isActive(href) && 'bg-brand-50')}>
              <Icon className="h-5 w-5" strokeWidth={2.4} />
            </span>
            {t(label)}
          </Link>
        ))}
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open}
          className={cn('flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-extrabold', moreActive || open ? 'text-brand-600' : 'text-gray-500')}>
          <span className={cn('grid h-8 w-12 place-items-center rounded-xl', (moreActive || open) && 'bg-brand-50')}>
            {open ? <X className="h-5 w-5" strokeWidth={2.4} /> : <Menu className="h-5 w-5" strokeWidth={2.4} />}
          </span>
          {t('More')}
        </button>
      </nav>
    </>
  )
}
