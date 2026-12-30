'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BadgeCheck, Download, FileText, RefreshCw, Trash2, Upload, X } from 'lucide-react'
import { resumeApi, userApi } from '@/lib/api'
import { cn } from '@/lib/utils'
import { PipSays } from '@/components/mascot/Pip'
import { useFormat, useT } from '@/lib/i18n'

interface ResumeInfo {
  hasResume: boolean
  fileName?: string
  uploadedAt?: string
  scanned?: boolean
  readable?: boolean
  skills?: string[]
}

interface UserSkill { skillId: string; source: 'MANUAL' | 'RESUME' | 'ROADMAP'; skill: { id: string; name: string; category: string } }

interface Match { score: number; matched: string[]; missing: string[]; found: number }

export default function ResumeTab() {
  const qc = useQueryClient()
  const { t } = useT()
  const fmt = useFormat()
  const fileRef = useRef<HTMLInputElement>(null)
  const [jd, setJd] = useState('')

  const { data: info, isLoading } = useQuery<ResumeInfo>({
    queryKey: ['resume'],
    queryFn: () => resumeApi.info().then((r) => r.data),
  })
  const { data: skills } = useQuery<UserSkill[]>({
    queryKey: ['user-skills'],
    queryFn: () => userApi.skills().then((r) => r.data),
  })

  // Anything that changes skills reshapes every roadmap.
  const refresh = () => {
    for (const key of [['resume'], ['user-skills'], ['skill-gap'], ['roadmap'], ['roadmaps']]) qc.invalidateQueries({ queryKey: key })
  }

  const upload = useMutation({ mutationFn: (file: File) => resumeApi.upload(file), onSuccess: refresh })
  const scan = useMutation({ mutationFn: () => resumeApi.scan(), onSuccess: refresh })
  const remove = useMutation({ mutationFn: () => resumeApi.remove(), onSuccess: refresh })
  const dropSkill = useMutation({ mutationFn: (skillId: string) => userApi.removeSkill(skillId), onSuccess: refresh })
  const match = useMutation<Match, unknown, string>({ mutationFn: (text) => resumeApi.match(text).then((r) => r.data) })

  async function download() {
    const { data } = await resumeApi.download()
    const url = URL.createObjectURL(data)
    const a = document.createElement('a')
    a.href = url
    a.download = info?.fileName ?? 'resume.pdf'
    a.click()
    URL.revokeObjectURL(url)
  }

  // Every skill read off the resume that is on the profile. Ones that came
  // from the resume can be removed here; ones already learned or added by
  // hand stay, with a note saying where they came from.
  const byName = new Map((skills ?? []).map((s) => [s.skill.name, s]))
  const fromResume = (info?.skills ?? []).map((name) => byName.get(name)).filter((s): s is UserSkill => !!s)
  const busy = upload.isPending || scan.isPending

  return (
    <div className="space-y-6">
      <p className="max-w-2xl font-semibold text-gray-600">
        {t('We read the skills off your resume. Your roadmaps mark those topics as known and skip them, so you spend your time on what’s new.')}
      </p>

      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.docx"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) upload.mutate(file)
          e.target.value = ''
        }}
      />

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-3xl bg-surface-elevated" />
      ) : !info?.hasResume ? (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="flex w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-surface-border bg-white py-14 transition-colors hover:border-brand-300"
        >
          <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-100 text-brand-600">
            <Upload className="h-6 w-6" />
          </span>
          <span className="font-display text-xl font-semibold text-gray-900">
            {upload.isPending ? t('Reading your resume…') : t('Upload your resume')}
          </span>
          <span className="text-sm font-semibold text-gray-500">{t('PDF or DOCX, up to 5 MB · +15 XP the first time')}</span>
        </button>
      ) : (
        <section className="card p-5">
          <div className="flex flex-wrap items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-100 text-brand-600">
              <FileText className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-extrabold text-gray-900">{info.fileName}</div>
              {info.uploadedAt && (
                <div className="text-sm font-semibold text-gray-500">
                  {t('Uploaded {date}', { date: fmt.date(info.uploadedAt) })}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => fileRef.current?.click()} disabled={busy} className="btn-secondary text-sm">
                <Upload className="h-4 w-4" /> {upload.isPending ? t('Reading…') : t('Replace')}
              </button>
              <button onClick={download} className="btn-ghost text-sm" aria-label={t('Download resume')}><Download className="h-4 w-4" /></button>
              <button onClick={() => remove.mutate()} disabled={remove.isPending} className="btn-ghost text-sm text-coral-700" aria-label={t('Remove resume')}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {info.scanned && !info.readable && (
            <p className="mt-4 rounded-2xl bg-sun-50 px-4 py-3 text-sm font-semibold text-gray-800 ring-2 ring-sun-100">
              {t('We couldn’t read text from this file. A PDF exported from a word processor, or a DOCX, works best (scanned images don’t).')}
            </p>
          )}
          {!info.scanned && (
            <button onClick={() => scan.mutate()} disabled={busy} className="btn-secondary mt-4 text-sm">
              <RefreshCw className={cn('h-4 w-4', scan.isPending && 'animate-spin')} /> {t('Read skills from this resume')}
            </button>
          )}
        </section>
      )}

      {(upload.isError || scan.isError) && (
        <p role="alert" className="text-sm font-bold text-coral-700">{t('That didn’t work. Check the file is a PDF or DOCX under 5 MB and try again.')}</p>
      )}

      {info?.hasResume && info.readable && (
        <section className="card p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold text-gray-900">{t('Skills we found')}</h2>
            <button onClick={() => scan.mutate()} disabled={busy} className="btn-ghost -mr-3 text-sm">
              <RefreshCw className={cn('h-4 w-4', scan.isPending && 'animate-spin')} /> {t('Read again')}
            </button>
          </div>
          {fromResume.length > 0 ? (
            <>
              <p className="mt-1 text-sm font-semibold text-gray-600">
                {t('Remove anything you wouldn’t want to be asked about in an interview. Topics for these skills show as known on your roadmaps.')}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {fromResume.map((s) => (
                  <li key={s.skillId} className="flex items-center gap-1.5 rounded-xl border-2 border-mint-100 bg-mint-50 py-1 pl-2.5 pr-1 text-sm font-extrabold text-gray-800">
                    <BadgeCheck className="h-4 w-4 text-mint-600" /> {s.skill.name}
                    {s.source !== 'RESUME' ? (
                      <span className="px-1.5 text-xs font-bold text-gray-500">{s.source === 'ROADMAP' ? t('Learned on a roadmap') : t('Added by you')}</span>
                    ) : (
                    <button
                      onClick={() => dropSkill.mutate(s.skillId)}
                      disabled={dropSkill.isPending}
                      className="rounded-lg p-1 text-gray-500 hover:bg-white hover:text-coral-700"
                      aria-label={t('Remove {name}', { name: s.skill.name })}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    )}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-2 text-sm font-semibold text-gray-600">
              {info.skills?.length ? t('You removed every skill we found.') : t('We read your resume but didn’t spot any skills we track yet.')}
            </p>
          )}
          <Link href="/roadmaps" className="btn-primary mt-5">{t('See your roadmaps')}</Link>
        </section>
      )}

      {info && !info.hasResume && (
        <PipSays mood="thinking">
          {t('No resume yet? Your roadmaps still work. They start from the top, and you can mark topics you know as you go.')}
        </PipSays>
      )}

      <section className="card p-5">
        <h2 className="text-xl font-semibold text-gray-900">{t('Check a job description')}</h2>
        <p className="mt-1 text-sm font-semibold text-gray-600">{t('Paste a posting to see which of its skills you have and which you’re missing.')}</p>
        <label htmlFor="jd" className="sr-only">{t('Job description')}</label>
        <textarea
          id="jd"
          className="input mt-3 h-36 resize-y text-sm"
          placeholder={t('Paste a job description here…')}
          value={jd}
          onChange={(e) => setJd(e.target.value)}
        />
        <button onClick={() => match.mutate(jd)} disabled={!jd.trim() || match.isPending} className="btn-secondary mt-3">
          {match.isPending ? t('Checking…') : t('Check my match')}
        </button>

        {match.data && (
          match.data.found === 0 ? (
            <p className="mt-4 text-sm font-semibold text-gray-600">{t('We didn’t find any skills we track in that text.')}</p>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className={cn(
                  'font-display text-4xl font-semibold tabular',
                  match.data.score >= 70 ? 'text-mint-700' : match.data.score >= 40 ? 'text-sun-700' : 'text-coral-700',
                )}>
                  {match.data.score}%
                </div>
                <p className="text-sm font-semibold text-gray-700">
                  {t('You have {a} of the {b} skills it names.', { a: match.data.matched.length, b: match.data.found })}{' '}
                  {match.data.score >= 70 ? t('Strong match. Apply!') : match.data.score >= 40 ? t('Worth applying, and worth closing a gap or two.') : t('A stretch for now. Your roadmap can close the gaps.')}
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <SkillList title={t('You have')} none={t('None')} tone="mint" items={match.data.matched} />
                <SkillList title={t('Missing')} none={t('None')} tone="coral" items={match.data.missing} />
              </div>
            </div>
          )
        )}
      </section>
    </div>
  )
}

function SkillList({ title, items, tone, none }: { title: string; items: string[]; tone: 'mint' | 'coral'; none: string }) {
  return (
    <div>
      <h3 className={cn('text-sm font-extrabold', tone === 'mint' ? 'text-mint-700' : 'text-coral-700')}>
        {title} ({items.length})
      </h3>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {items.length === 0 && <li className="text-sm font-semibold text-gray-500">{none}</li>}
        {items.map((s) => (
          <li key={s} className={cn('badge px-2.5 py-1', tone === 'mint' ? 'bg-mint-100 text-mint-700' : 'bg-coral-100 text-coral-700')}>{s}</li>
        ))}
      </ul>
    </div>
  )
}
