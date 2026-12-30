'use client'

import { Check, Target, BookOpen, Briefcase } from 'lucide-react'
import { useT } from '@/lib/i18n'
import type { Quest } from '@/lib/progress'
import { cn } from '@/lib/utils'

const ICONS: Record<string, typeof Target> = { goal: Target, learn: BookOpen, pipeline: Briefcase }

export default function QuestList({ quests }: { quests: Quest[] }) {
  const { t } = useT()
  // Quest titles come from the server in English; the goal one carries a number.
  const title = (q: Quest) => q.id === 'goal' ? t('Earn {n} XP', { n: q.target }) : t(q.title)
  return (
    <ul className="space-y-3">
      {quests.map((q) => {
        const Icon = ICONS[q.id] ?? Target
        const done = q.progress >= q.target
        const pct = Math.round((q.progress / q.target) * 100)
        return (
          <li key={q.id} className="flex items-center gap-3">
            <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-2xl', done ? 'bg-mint-100 text-mint-700' : 'bg-sun-100 text-sun-700')}>
              {done ? <Check className="h-5 w-5" strokeWidth={3} /> : <Icon className="h-5 w-5" strokeWidth={2.5} />}
            </span>
            <div className="min-w-0 flex-1">
              <div className={cn('text-sm font-bold', done ? 'text-gray-500 line-through decoration-2' : 'text-gray-800')}>{title(q)}</div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-border">
                  <div className={cn('h-full rounded-full transition-[width] duration-700', done ? 'bg-mint-500' : 'bg-sun-500')} style={{ width: `${pct}%` }} />
                </div>
                <span className="w-12 text-right text-xs font-bold text-gray-500 tabular">{q.progress}/{q.target}</span>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
