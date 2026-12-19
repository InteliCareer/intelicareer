'use client'

import { useEffect, useRef, useState } from 'react'
import { useProgress, type Progress } from '@/lib/progress'
import Pip from '@/components/mascot/Pip'
import Flame from './Flame'
import { useT } from '@/lib/i18n'

type Moment =
  | { kind: 'xp'; amount: number }
  | { kind: 'streak'; streak: number }
  | { kind: 'goal'; goal: number }
  | { kind: 'level'; level: number }

// Watches progress and celebrates what changed: XP earned, the streak lit for
// the day, the daily goal reached, a new level. The biggest moment wins.
export default function Celebrate() {
  const { data } = useProgress()
  const prev = useRef<Progress | null>(null)
  const [moment, setMoment] = useState<Moment | null>(null)
  const { t } = useT()

  useEffect(() => {
    if (!data) return
    const before = prev.current
    prev.current = data
    if (!before || data.xp <= before.xp) return

    let next: Moment = { kind: 'xp', amount: data.xp - before.xp }
    if (!before.activeToday && data.activeToday) next = { kind: 'streak', streak: data.streak }
    if (before.todayXp < data.dailyGoal && data.todayXp >= data.dailyGoal) next = { kind: 'goal', goal: data.dailyGoal }
    if (data.level > before.level) next = { kind: 'level', level: data.level }
    setMoment(next)
  }, [data])

  useEffect(() => {
    if (!moment) return
    const id = setTimeout(() => setMoment(null), moment.kind === 'xp' ? 2600 : 4200)
    return () => clearTimeout(id)
  }, [moment])

  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-24 left-3 right-3 z-50 flex justify-end md:bottom-6 md:left-auto md:right-6">
      {moment && (
        <div
          key={JSON.stringify(moment)}
          className="pointer-events-auto flex animate-pop items-center gap-3 rounded-3xl border-2 border-surface-border bg-white py-3 pl-3 pr-5 shadow-lift"
          onClick={() => setMoment(null)}
        >
          <Pip mood="cheer" size={56} />
          <div>
            {moment.kind === 'xp' && (
              <>
                <div className="font-display text-2xl font-semibold text-sun-700 tabular">+{moment.amount} XP</div>
                <div className="text-sm font-bold text-gray-600">{t('Nice, that counts.')}</div>
              </>
            )}
            {moment.kind === 'streak' && (
              <>
                <div className="flex items-center gap-1.5 font-display text-2xl font-semibold text-coral-600">
                  <Flame size={22} /> {t('{n}-day streak', { n: moment.streak })}
                </div>
                <div className="text-sm font-bold text-gray-600">
                  {moment.streak === 1 ? t('Day one. Every streak starts here.') : t('You showed up again. That is the whole trick.')}
                </div>
              </>
            )}
            {moment.kind === 'goal' && (
              <>
                <div className="font-display text-2xl font-semibold text-mint-700">{t('Daily goal reached')}</div>
                <div className="text-sm font-bold text-gray-600">{t('{n} XP today. Anything else is a bonus.', { n: moment.goal })}</div>
              </>
            )}
            {moment.kind === 'level' && (
              <>
                <div className="font-display text-2xl font-semibold text-brand-600">{t('Level {n}!', { n: moment.level })}</div>
                <div className="text-sm font-bold text-gray-600">{t('Look how far you have come.')}</div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
