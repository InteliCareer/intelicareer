'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import Pip from '@/components/mascot/Pip'
import {
  Home, Map, Briefcase, Rocket, TrendingUp, BarChart3, UserRound, LogOut,
} from 'lucide-react'

const groups = [
  {
    label: 'Your path',
    items: [
      { label: 'Home',       href: '/dashboard',  icon: Home },
      { label: 'Roadmaps',   href: '/roadmaps',   icon: Map },
    ],
  },
  {
    label: 'Job search',
    items: [
      { label: 'Applications', href: '/tracker',    icon: Briefcase },
      { label: 'Find jobs',    href: '/auto-apply', icon: Rocket },
    ],
  },
  {
    label: 'Know the market',
    items: [
      { label: 'Market',    href: '/market',   icon: TrendingUp },
      { label: 'Insights',  href: '/insights', icon: BarChart3 },
    ],
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()
  const { t } = useT()

  function handleLogout() {
    logout()
    router.push('/login')
  }

  return (
    <aside className="hidden h-screen w-60 md:flex shrink-0 flex-col border-r-2 border-surface-border bg-surface">
      <Link href="/dashboard" className="flex items-center gap-2 px-5 pb-4 pt-5">
        <Pip size={38} />
        <span className="font-display text-xl font-semibold text-gray-900">InteliCareer</span>
      </Link>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2">
        {groups.map((g) => (
          <div key={g.label}>
            <div className="px-3 pb-1.5 text-xs font-extrabold text-gray-500">{t(g.label)}</div>
            <div className="space-y-1">
              {g.items.map(({ label, href, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(href + '/')
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-2xl border-2 px-3 py-2 text-[15px] font-extrabold transition-colors',
                      active
                        ? 'border-brand-200 bg-brand-50 text-brand-700'
                        : 'border-transparent text-gray-600 hover:bg-white hover:text-gray-900',
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" strokeWidth={2.4} />
                    {t(label)}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-1 border-t-2 border-surface-border px-3 pb-4 pt-3">
        <Link
          href="/profile"
          aria-current={pathname === '/profile' ? 'page' : undefined}
          className={cn(
            'flex items-center gap-3 rounded-2xl border-2 px-3 py-2 text-[15px] font-extrabold transition-colors',
            pathname === '/profile' ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-transparent text-gray-600 hover:bg-white hover:text-gray-900',
          )}
        >
          <UserRound className="h-5 w-5" strokeWidth={2.4} /> {t('Profile')}
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-sm font-bold text-gray-600 transition-colors hover:bg-coral-50 hover:text-coral-700"
        >
          <LogOut className="h-4 w-4" strokeWidth={2.4} /> {t('Sign out')}
        </button>
        {user && (
          <div className="mt-2 flex items-center gap-2.5 px-3 py-1">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sun-100 font-display text-sm font-semibold text-sun-700">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-gray-800">{user.name}</div>
              <div className="truncate text-xs text-gray-500">{user.email}</div>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
