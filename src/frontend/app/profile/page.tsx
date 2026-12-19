'use client'

import { Suspense, useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { FileText, Settings, Target } from 'lucide-react'
import { userApi } from '@/lib/api'
import { useProgress } from '@/lib/progress'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import ResumeTab from '@/components/profile/ResumeTab'
import SkillsTab from '@/components/profile/SkillsTab'
import SettingsTab from '@/components/profile/SettingsTab'

const TABS = [
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'skills', label: 'Skill gap', icon: Target },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const
type Tab = (typeof TABS)[number]['id']

// Resume, skills and settings in one place: everything that describes you
// and shapes your roadmaps and job matches.
function Profile() {
  const { t } = useT()
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const tab: Tab = (TABS.find((x) => x.id === params.get('tab'))?.id) ?? 'resume'
  const { data: me } = useQuery({ queryKey: ['user-profile'], queryFn: () => userApi.me().then((r) => r.data) })
  const { data: progress } = useProgress()

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 pt-6 sm:px-8 sm:pt-8">
      <header className="flex flex-wrap items-center gap-4">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-sun-100 font-display text-3xl font-semibold text-sun-700">
          {(me?.name ?? '?').charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="page-title truncate">{me?.name ?? t('Profile')}</h1>
          <p className="truncate font-semibold text-gray-600">
            {[me?.profile?.targetRole, progress ? t('Level {n}', { n: progress.level }) : null].filter(Boolean).join(' · ')}
          </p>
        </div>
      </header>

      <div role="tablist" aria-label={t('Profile')} className="mt-6 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1 ring-2 ring-surface-border">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            onClick={() => router.replace(`${pathname}?tab=${id}`, { scroll: false })}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-2 py-2.5 text-sm font-extrabold transition-colors sm:px-4 sm:text-base',
              tab === id ? 'bg-brand-500 text-white' : 'text-gray-600 hover:bg-surface hover:text-gray-900',
            )}
          >
            <Icon className="hidden h-4 w-4 sm:block" /> {t(label)}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mt-6">
        {tab === 'resume' && <ResumeTab />}
        {tab === 'skills' && <SkillsTab />}
        {tab === 'settings' && <SettingsTab />}
      </div>
    </div>
  )
}

// Everything here is the signed-in user's data, so render it in the browser
// only: no server HTML to disagree with the first client render.
export default function ProfilePage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return null
  return <Suspense><Profile /></Suspense>
}
