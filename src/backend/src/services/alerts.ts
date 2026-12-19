// Email alerts, checked every few minutes:
//   - new jobs that fit you (daily or weekly), scored with services/jobMatch;
//   - a streak reminder in the evening when today has no activity yet and
//     the streak would end at midnight.
// Both are off until the user turns them on in Profile → Settings, and
// both are written in the user's language.

import { prisma } from '../lib/prisma'
import { sendEmail } from './email'
import { loadMatchProfile, matchJob, type JobMatch } from './jobMatch'
import { dayKey, shiftDay } from './progress'

export type Locale = 'en' | 'pt-BR'
const DAY = 24 * 60 * 60 * 1000
const APP_URL = () => process.env.FRONTEND_URL || 'http://localhost:3100'

function localHour(timeZone: string) {
  try {
    return Number(new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', hourCycle: 'h23' }).format(new Date()))
  } catch {
    return new Date().getUTCHours()
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))

// Same warm paper look as the app.
function layout(body: string, locale: Locale) {
  const footer = locale === 'pt-BR'
    ? `Você recebe este email porque ativou alertas no InteliCareer. <a href="${APP_URL()}/profile?tab=settings" style="color:#7c4dff;">Mudar alertas</a>`
    : `You get this email because you turned on alerts in InteliCareer. <a href="${APP_URL()}/profile?tab=settings" style="color:#7c4dff;">Change alerts</a>`
  return `
  <div style="background:#fff8ee;padding:24px 12px;font-family:Nunito,system-ui,sans-serif;color:#2b2140;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:2px solid #efe3d2;border-radius:24px;padding:28px;">
      <div style="font-weight:800;color:#7c4dff;font-size:15px;margin-bottom:12px;">InteliCareer</div>
      ${body}
    </div>
    <p style="max-width:560px;margin:14px auto 0;font-size:12px;color:#8a7f95;text-align:center;">${footer}</p>
  </div>`
}

const button = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:#7c4dff;color:#fff;font-weight:800;padding:12px 20px;border-radius:14px;text-decoration:none;box-shadow:0 4px 0 #4520a3;">${label}</a>`

// ── New jobs that fit ──────────────────────────────────────────────────────

interface FitJob { id: string; title: string; company: string; location: string | null; isRemote: boolean; applyUrl: string | null; sourceUrl: string | null; match: JobMatch }

export async function fittingNewJobs(userId: string, since: Date, limit = 8): Promise<FitJob[]> {
  const me = await loadMatchProfile(userId)
  const touched = await prisma.autoApply.findMany({ where: { userId }, select: { jobId: true } })
  const jobs = await prisma.job.findMany({
    where: {
      scrapedAt: { gte: since },
      autoApplyStatus: { not: 'NOT_ELIGIBLE' },
      id: { notIn: touched.map((t) => t.jobId) },
    },
    select: {
      id: true, title: true, company: true, location: true, isRemote: true, applyUrl: true, sourceUrl: true,
      description: true, skillsTaggedAt: true, jobSkills: { select: { skill: { select: { name: true } } } },
    },
  })
  return jobs
    .map((j) => ({ ...j, match: matchJob({ ...j, skills: j.skillsTaggedAt ? j.jobSkills.map((s) => s.skill.name) : undefined }, me) }))
    .filter((j) => j.match.fit === 'great' || j.match.fit === 'good')
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, limit)
}

function jobsEmail(name: string, jobs: FitJob[], locale: Locale) {
  const pt = locale === 'pt-BR'
  const rows = jobs.map((j) => `
    <tr><td style="padding:12px 0;border-bottom:1px solid #f3eadc;">
      <div style="font-weight:800;font-size:16px;">${esc(j.title)}</div>
      <div style="color:#6b6078;font-size:14px;">${esc(j.company)} · ${j.isRemote ? (pt ? 'Remoto' : 'Remote') : esc(j.location ?? '')}</div>
      <div style="margin-top:4px;font-size:13px;font-weight:800;color:#0f7d65;">${j.match.score}% ${pt ? 'de compatibilidade' : 'match'}</div>
    </td></tr>`).join('')
  const first = esc(name.split(' ')[0] || '')
  const body = `
    <h1 style="font-size:24px;margin:0 0 8px;">${pt ? `${first}, ${jobs.length === 1 ? 'uma vaga nova combina' : `${jobs.length} vagas novas combinam`} com você` : `${first}, ${jobs.length === 1 ? 'a new job fits' : `${jobs.length} new jobs fit`} you`}</h1>
    <p style="margin:0 0 16px;color:#4a4058;">${pt ? 'Escolhidas pelo seu currículo, cargo-alvo e experiência.' : 'Picked from your resume, target role and experience.'}</p>
    <table style="width:100%;border-collapse:collapse;">${rows}</table>
    <div style="margin-top:20px;">${button(`${APP_URL()}/auto-apply`, pt ? 'Ver vagas' : 'See the jobs')}</div>`
  return {
    subject: pt
      ? `${jobs.length} ${jobs.length === 1 ? 'vaga nova combina' : 'vagas novas combinam'} com você`
      : `${jobs.length} new ${jobs.length === 1 ? 'job fits' : 'jobs fit'} you`,
    html: layout(body, locale),
  }
}

// ── Streak reminder ────────────────────────────────────────────────────────

function streakEmail(name: string, streak: number, locale: Locale) {
  const pt = locale === 'pt-BR'
  const first = esc(name.split(' ')[0] || '')
  const body = `
    <div style="font-size:44px;line-height:1;">🔥</div>
    <h1 style="font-size:24px;margin:10px 0 8px;">${pt ? `Sua sequência de ${streak} ${streak === 1 ? 'dia' : 'dias'} termina à meia-noite` : `Your ${streak}-day streak ends at midnight`}</h1>
    <p style="margin:0 0 18px;color:#4a4058;">${pt
      ? `Oi, ${first}! Um passo pequeno mantém ela viva: um tópico do roadmap, ou mover uma candidatura.`
      : `Hi ${first}! One small step keeps it going: a roadmap topic, or moving one application along.`}</p>
    ${button(`${APP_URL()}/dashboard`, pt ? 'Fazer um passo' : 'Take one step')}`
  return {
    subject: pt ? `Sua sequência de ${streak} ${streak === 1 ? 'dia' : 'dias'} termina hoje à noite` : `Your ${streak}-day streak ends tonight`,
    html: layout(body, locale),
  }
}

// ── Runner ─────────────────────────────────────────────────────────────────

async function userBits(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true, profile: { select: { locale: true } }, progress: true },
  })
  if (!user) return null
  const locale: Locale = user.profile?.locale === 'pt-BR' ? 'pt-BR' : 'en'
  return { ...user, locale, timezone: user.progress?.timezone ?? 'UTC' }
}

export async function runJobAlert(userId: string, opts: { force?: boolean } = {}) {
  const prefs = await prisma.alertPrefs.findUnique({ where: { userId } })
  const u = await userBits(userId)
  if (!u || (!opts.force && (!prefs || prefs.jobAlerts === 'off'))) return { sent: false, count: 0 }

  const every = prefs?.jobAlerts === 'daily' ? DAY : 7 * DAY
  const since = prefs?.lastJobAlertAt ?? new Date(Date.now() - every)
  const jobs = await fittingNewJobs(userId, opts.force ? new Date(0) : since)
  if (!opts.force) await prisma.alertPrefs.update({ where: { userId }, data: { lastJobAlertAt: new Date() } })
  if (jobs.length === 0) return { sent: false, count: 0 }

  const { subject, html } = jobsEmail(u.name, jobs, u.locale)
  const result = await sendEmail({ userId, to: u.email, subject, html, type: 'job_alert' })
  return { sent: true, count: jobs.length, previewUrl: result.previewUrl }
}

export async function runStreakReminder(userId: string, opts: { force?: boolean } = {}) {
  const prefs = await prisma.alertPrefs.findUnique({ where: { userId } })
  const u = await userBits(userId)
  if (!u || !u.progress) return { sent: false }
  const today = dayKey(new Date(), u.timezone)
  const atRisk = u.progress.lastActiveDay === shiftDay(today, -1) && u.progress.currentStreak > 0

  if (!opts.force) {
    if (!prefs?.streakReminder || !atRisk) return { sent: false }
    if (prefs.lastStreakReminderDay === today || localHour(u.timezone) < prefs.reminderHour) return { sent: false }
    await prisma.alertPrefs.update({ where: { userId }, data: { lastStreakReminderDay: today } })
  }

  const { subject, html } = streakEmail(u.name, Math.max(u.progress.currentStreak, 1), u.locale)
  const result = await sendEmail({ userId, to: u.email, subject, html, type: 'streak_reminder' })
  return { sent: true, previewUrl: result.previewUrl }
}

// Checks every opted-in user; cheap enough to run every 15 minutes.
export async function runAlerts() {
  const all = await prisma.alertPrefs.findMany({
    where: { OR: [{ jobAlerts: { not: 'off' } }, { streakReminder: true }] },
    include: { user: { select: { progress: { select: { timezone: true } } } } },
  })
  for (const p of all) {
    try {
      const tz = p.user.progress?.timezone ?? 'UTC'
      if (p.streakReminder) await runStreakReminder(p.userId)
      // Job alerts go out in the morning, once the period has passed.
      const every = p.jobAlerts === 'daily' ? DAY : 7 * DAY
      const due = !p.lastJobAlertAt || Date.now() - p.lastJobAlertAt.getTime() >= every - 30 * 60 * 1000
      if (p.jobAlerts !== 'off' && due && localHour(tz) >= 9) await runJobAlert(p.userId)
    } catch (err) {
      console.error('[alerts] failed for', p.userId, err)
    }
  }
}

export function startAlertScheduler() {
  if (process.env.ALERTS_DISABLED === 'true') return
  const tick = () => runAlerts().catch((err) => console.error('[alerts]', err))
  setTimeout(tick, 60 * 1000)
  setInterval(tick, 15 * 60 * 1000)
}
