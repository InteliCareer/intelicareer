'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, BadgeCheck, CheckCircle2, Plus, X } from 'lucide-react'
import { marketApi, skillsApi, userApi } from '@/lib/api'
import { useProgress } from '@/lib/progress'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface Skill { id: string; name: string; category: string }
interface UserSkill { id: string; skillId: string; level: string; source: 'MANUAL' | 'RESUME' | 'ROADMAP'; skill: Skill }
interface GapItem { skill: string; category: string; demandPct: number; hasSkill: boolean }
interface Gap {
  area: string
  areas: { slug: string; title: string }[]
  totalJobs: number
  coverageScore: number
  gaps: GapItem[]
  strengths: GapItem[]
  all: GapItem[]
}

const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] as const
const LEVEL_LABEL: Record<string, string> = { BEGINNER: 'Beginner', INTERMEDIATE: 'Intermediate', ADVANCED: 'Advanced', EXPERT: 'Expert' }
const SOURCE_LABEL: Record<UserSkill['source'], string> = { MANUAL: 'Added by you', RESUME: 'From your resume', ROADMAP: 'Learned on a roadmap' }

export default function SkillsTab() {
  const qc = useQueryClient()
  const { t } = useT()
  const { data: progress } = useProgress()
  const [area, setArea] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)

  const { data: userSkills = [] } = useQuery<UserSkill[]>({
    queryKey: ['user-skills'],
    queryFn: () => userApi.skills().then((r) => r.data),
  })
  const activeArea = area ?? (progress?.activeRoadmap !== 'job-search' ? progress?.activeRoadmap : null) ?? undefined
  const { data: gap, isLoading } = useQuery<Gap>({
    queryKey: ['skill-gap', 'area', activeArea],
    queryFn: () => marketApi.skillGapArea(activeArea).then((r) => r.data),
  })

  const refresh = () => {
    for (const key of [['user-skills'], ['skill-gap'], ['roadmap'], ['roadmaps']]) qc.invalidateQueries({ queryKey: key })
  }
  const remove = useMutation({ mutationFn: (skillId: string) => userApi.removeSkill(skillId), onSuccess: refresh })

  const coverage = gap?.coverageScore ?? 0

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-2 text-xl font-semibold text-gray-900">{t('Compare against')}</h2>
          {gap?.areas.map((a) => (
            <button
              key={a.slug}
              onClick={() => setArea(a.slug)}
              aria-pressed={gap.area === a.slug}
              className={cn(
                'rounded-2xl border-2 px-3.5 py-1.5 text-sm font-extrabold transition-colors',
                gap.area === a.slug ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-surface-border bg-white text-gray-600 hover:text-gray-900',
              )}
            >
              {t(a.title)}
            </button>
          ))}
        </div>

        {isLoading || !gap ? (
          <div className="mt-5 h-24 animate-pulse rounded-2xl bg-surface-elevated" />
        ) : gap.totalJobs === 0 ? (
          <p className="mt-4 text-sm font-semibold text-gray-600">{t('No postings for this area yet. Scan some companies in Find jobs.')}</p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Stat value={`${coverage}%`} label={t('of the top skills covered')} tone={coverage >= 70 ? 'mint' : coverage >= 40 ? 'sun' : 'coral'} />
            <Stat value={String(gap.strengths.length)} label={t('in-demand skills you have')} tone="mint" />
            <Stat value={String(gap.gaps.length)} label={t('to learn, from {n} postings', { n: gap.totalJobs })} tone="coral" />
          </div>
        )}
      </section>

      {gap && gap.all.length > 0 && (
        <section className="card p-5">
          <h2 className="text-xl font-semibold text-gray-900">{t('What employers ask for')}</h2>
          <p className="mt-1 text-sm font-semibold text-gray-600">{t('Share of postings that name each skill. The ones you’re missing are worth a roadmap topic.')}</p>
          <ol className="mt-4 space-y-2">
            {gap.all.map((item) => (
              <li key={item.skill} className="flex items-center gap-3">
                <span className="w-28 shrink-0 truncate text-sm font-extrabold text-gray-800">{item.skill}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface-elevated">
                  <div className={cn('h-full rounded-full', item.hasSkill ? 'bg-mint-500' : 'bg-coral-400')} style={{ width: `${Math.max(item.demandPct, 3)}%` }} />
                </div>
                <span className="w-10 shrink-0 text-right text-sm font-bold text-gray-600 tabular">{item.demandPct}%</span>
                {item.hasSkill
                  ? <CheckCircle2 className="h-4 w-4 shrink-0 text-mint-600" aria-label={t('You have it')} />
                  : <AlertCircle className="h-4 w-4 shrink-0 text-coral-500" aria-label={t('Missing')} />}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{t('Your skills')}</h2>
            <p className="text-sm font-semibold text-gray-600">{t('From your resume, your roadmaps, and the ones you add here.')}</p>
          </div>
          <button onClick={() => setAdding(true)} className="btn-primary"><Plus className="h-4 w-4" /> {t('Add a skill')}</button>
        </div>
        {userSkills.length === 0 ? (
          <p className="mt-4 text-sm font-semibold text-gray-600">{t('No skills yet. Upload your resume or add them by hand.')}</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {userSkills.map((us) => (
              <li key={us.id} title={t(SOURCE_LABEL[us.source])}
                className="flex items-center gap-1.5 rounded-xl border-2 border-surface-border bg-white py-1 pl-2.5 pr-1 text-sm font-extrabold text-gray-800">
                {us.source === 'RESUME' ? <BadgeCheck className="h-4 w-4 text-mint-600" /> : null}
                {us.skill.name}
                <span className="text-xs font-bold text-gray-500">{t(LEVEL_LABEL[us.level] ?? us.level)}</span>
                <button onClick={() => remove.mutate(us.skillId)} disabled={remove.isPending}
                  className="rounded-lg p-1 text-gray-500 hover:bg-surface-elevated hover:text-coral-700" aria-label={t('Remove {name}', { name: us.skill.name })}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {adding && <AddSkill onClose={() => setAdding(false)} onAdded={refresh} />}
    </div>
  )
}

function Stat({ value, label, tone }: { value: string; label: string; tone: 'mint' | 'sun' | 'coral' }) {
  const color = { mint: 'text-mint-700', sun: 'text-sun-700', coral: 'text-coral-700' }[tone]
  return (
    <div className="rounded-2xl bg-surface px-4 py-3 ring-2 ring-surface-border">
      <div className={cn('font-display text-3xl font-semibold tabular', color)}>{value}</div>
      <div className="text-sm font-bold text-gray-600">{label}</div>
    </div>
  )
}

function AddSkill({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const { t } = useT()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Skill | null>(null)
  const [level, setLevel] = useState<string>('INTERMEDIATE')

  const { data: results = [] } = useQuery<Skill[]>({
    queryKey: ['skill-search', query],
    queryFn: () => skillsApi.search(query).then((r) => r.data),
    enabled: query.length >= 2,
  })
  const add = useMutation({
    mutationFn: () => userApi.addSkill({ skillId: selected!.id, level }),
    onSuccess: () => { onAdded(); onClose() },
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button aria-label={t('Close')} className="absolute inset-0 bg-ink/25" onClick={onClose} tabIndex={-1} />
      <div role="dialog" aria-modal="true" aria-labelledby="add-skill" className="relative w-full max-w-sm animate-rise rounded-3xl border-2 border-surface-border bg-surface p-6">
        <div className="flex items-center justify-between">
          <h2 id="add-skill" className="text-xl font-semibold text-gray-900">{t('Add a skill')}</h2>
          <button onClick={onClose} className="btn-ghost -mr-2 p-2" aria-label={t('Close')}><X className="h-4 w-4" /></button>
        </div>
        <label className="label mt-4" htmlFor="skill-q">{t('Skill')}</label>
        <input id="skill-q" autoFocus className="input" placeholder={t('e.g. TypeScript, Docker, AWS')} value={query}
          onChange={(e) => { setQuery(e.target.value); setSelected(null) }} />
        {results.length > 0 && !selected && (
          <ul className="mt-1 max-h-48 overflow-y-auto rounded-2xl border-2 border-surface-border bg-white">
            {results.map((s) => (
              <li key={s.id}>
                <button onClick={() => { setSelected(s); setQuery(s.name) }} className="w-full px-3 py-2 text-left text-sm font-bold text-gray-800 hover:bg-brand-50">
                  {s.name}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="label mt-4">{t('Level')}</div>
        <div className="grid grid-cols-2 gap-2">
          {LEVELS.map((l) => (
            <button key={l} onClick={() => setLevel(l)} aria-pressed={level === l}
              className={cn('rounded-xl border-2 py-2 text-sm font-extrabold', level === l ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-surface-border bg-white text-gray-600')}>
              {t(LEVEL_LABEL[l])}
            </button>
          ))}
        </div>
        <div className="mt-6 flex gap-2">
          <button onClick={onClose} className="btn-secondary flex-1">{t('Cancel')}</button>
          <button onClick={() => add.mutate()} disabled={!selected || add.isPending} className="btn-primary flex-1">
            {add.isPending ? t('Adding…') : t('Add')}
          </button>
        </div>
      </div>
    </div>
  )
}
