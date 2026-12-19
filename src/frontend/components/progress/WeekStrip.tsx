'use client'

import { cn } from '@/lib/utils'
import Flame from './Flame'
import { useT } from '@/lib/i18n'

export default function WeekStrip({ week }: { week: { day: string; xp: number }[] }) {
  const today = week[week.length - 1]?.day
  const { locale } = useT()
  const DAY = new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' })
  return (
    <ol className="grid grid-cols-7 gap-1.5">
      {week.map((d) => {
        const active = d.xp > 0
        return (
          <li key={d.day} className="flex flex-col items-center gap-1">
            <span className={cn('text-xs font-extrabold', d.day === today ? 'text-gray-900' : 'text-gray-500')}>
              {DAY.format(new Date(`${d.day}T12:00:00Z`))}
            </span>
            <span
              className={cn(
                'grid h-9 w-9 place-items-center rounded-full border-2',
                active ? 'border-coral-100 bg-coral-50' : 'border-surface-border bg-surface-elevated',
                d.day === today && !active && 'border-dashed border-coral-400',
              )}
              title={`${d.day}: ${d.xp} XP`}
            >
              <Flame lit={active} size={16} />
            </span>
          </li>
        )
      })}
    </ol>
  )
}
