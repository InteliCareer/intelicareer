'use client'

import Link from 'next/link'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import Flame from './Flame'
import GoalRing from './GoalRing'

export default function TopBar() {
  const { data: p } = useProgress()
  const { t } = useT()
  if (!p) return <div className="h-16" />

  const levelPct = Math.round((p.intoLevel / p.levelSize) * 100)

  return (
    <div className="sticky top-0 z-20 flex h-16 items-center justify-between gap-1 border-b-2 border-surface-border bg-surface/90 px-3 sm:justify-end sm:gap-2 sm:px-6 backdrop-blur-md">
      <Link
        href="/dashboard#streak"
        title={p.streakAtRisk ? t('Do one thing today to keep your streak') : t('{n}-day streak · best {best}', { n: p.streak, best: p.longestStreak })}
        className={cn(
          'flex items-center gap-1.5 rounded-2xl px-3 py-1.5 font-display text-lg font-semibold tabular transition-colors hover:bg-white',
          p.streak > 0 ? 'text-coral-600' : 'text-gray-400',
        )}
      >
        <Flame lit={p.activeToday} className={cn(p.activeToday && 'animate-flicker')} />
        {p.streak}
        <span className="sr-only">{t('day streak')}</span>
      </Link>

      <div
        className="flex items-center gap-2 rounded-2xl px-3 py-1.5 hover:bg-white"
        title={t('{a} of {b} XP today', { a: p.todayXp, b: p.dailyGoal })}
      >
        <GoalRing value={p.todayXp} target={p.dailyGoal} size={30} />
        <div className="leading-none">
          <div className="font-display text-base font-semibold text-gray-900 tabular">
            {p.todayXp}<span className="text-gray-400">/{p.dailyGoal}</span>
          </div>
          <div className="mt-0.5 text-[11px] font-bold text-gray-500">{t('XP today')}</div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 rounded-2xl px-3 py-1.5 hover:bg-white" title={t('{n} XP in total', { n: p.xp })}>
        <div className="grid h-8 w-8 place-items-center rounded-xl bg-brand-500 font-display text-sm font-semibold text-white shadow-ledge-sm [--ledge:#4520a3]">
          {p.level}
        </div>
        <div className="hidden w-24 sm:block">
          <div className="flex justify-between text-[11px] font-bold text-gray-500">
            <span>{t('Level {n}', { n: p.level })}</span>
            <span className="tabular">{p.intoLevel}/{p.levelSize}</span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-surface-border">
            <div className="h-full rounded-full bg-brand-500 transition-[width] duration-700" style={{ width: `${levelPct}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}
