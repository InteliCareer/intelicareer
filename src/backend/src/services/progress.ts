import { Prisma } from '@prisma/client'
import { prisma } from '../lib/prisma'

// XP for job-search actions. Roadmap topics carry their own XP (data/roadmaps).
export const XP = {
  APP_CREATED: 5,
  NOTE_ADDED: 3,
  RESUME_UPLOADED: 15,
  STAGE: {
    APPLIED: 10,
    SCREENING: 15,
    INTERVIEWING: 25,
    OFFER: 50,
    ACCEPTED: 100,
  } as Record<string, number>,
}

export const DAILY_GOALS = [10, 30, 50, 100] as const

// ── Days ───────────────────────────────────────────────────────────────────
// Streaks count calendar days in the user's own time zone, so "today" is
// computed per user rather than in server UTC.

export function isValidTimeZone(tz: string) {
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: tz })
    return true
  } catch {
    return false
  }
}

export function dayKey(date: Date, timeZone: string) {
  const tz = isValidTimeZone(timeZone) ? timeZone : 'UTC'
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(date)
}

export function shiftDay(day: string, delta: number) {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + delta)
  return d.toISOString().slice(0, 10)
}

// ── Levels ─────────────────────────────────────────────────────────────────
// Reaching level n takes 50·n·(n-1) XP in total: 100 for level 2, 300 for 3,
// 600 for 4, so each level asks for 100 more than the last.

export function xpForLevel(level: number) {
  return 50 * level * (level - 1)
}

export function levelFor(xp: number) {
  let level = 1
  while (xpForLevel(level + 1) <= xp) level++
  const floor = xpForLevel(level)
  const ceil = xpForLevel(level + 1)
  return { level, intoLevel: xp - floor, levelSize: ceil - floor }
}

// ── Progress rows ──────────────────────────────────────────────────────────

export async function getProgress(userId: string) {
  return prisma.userProgress.upsert({
    where: { userId },
    update: {},
    create: { userId },
  })
}

export function nextStreak(
  lastActiveDay: string | null,
  today: string,
  currentStreak: number,
) {
  if (lastActiveDay === today) return currentStreak
  if (lastActiveDay === shiftDay(today, -1)) return currentStreak + 1
  return 1
}

// Award XP once per (reason, refId). Returns the XP actually added: 0 when
// this action was already rewarded.
export async function awardXp(userId: string, reason: string, refId: string, amount: number) {
  if (amount <= 0) return 0
  const progress = await getProgress(userId)
  const today = dayKey(new Date(), progress.timezone)

  try {
    await prisma.xpEvent.create({ data: { userId, reason, refId, amount, day: today } })
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') return 0
    throw err
  }

  const currentStreak = nextStreak(progress.lastActiveDay, today, progress.currentStreak)
  await prisma.userProgress.update({
    where: { userId },
    data: {
      xp: { increment: amount },
      currentStreak,
      longestStreak: Math.max(progress.longestStreak, currentStreak),
      lastActiveDay: today,
    },
  })
  return amount
}

// Take back XP when an action is undone (a topic unmarked). The streak is
// left alone: the user was still active that day.
export async function revokeXp(userId: string, reason: string, refId: string) {
  const event = await prisma.xpEvent.findUnique({
    where: { userId_reason_refId: { userId, reason, refId } },
  })
  if (!event) return 0
  await prisma.$transaction([
    prisma.xpEvent.delete({ where: { id: event.id } }),
    prisma.userProgress.update({
      where: { userId },
      data: { xp: { decrement: event.amount } },
    }),
  ])
  return event.amount
}

// For hooks inside existing routes: XP must never break saving an
// application or a resume.
export async function safeAward(userId: string, reason: string, refId: string, amount: number) {
  try {
    return await awardXp(userId, reason, refId, amount)
  } catch (err) {
    console.error('[progress] award failed', reason, refId, err)
    return 0
  }
}

// ── Summary for the UI ─────────────────────────────────────────────────────

export async function progressSummary(userId: string) {
  const p = await getProgress(userId)
  const today = dayKey(new Date(), p.timezone)
  const yesterday = shiftDay(today, -1)

  // A streak survives until the end of the day after the last activity.
  const alive = p.lastActiveDay === today || p.lastActiveDay === yesterday
  const streak = alive ? p.currentStreak : 0

  const week = Array.from({ length: 7 }, (_, i) => shiftDay(today, i - 6))
  const [byDay, todayEvents] = await Promise.all([
    prisma.xpEvent.groupBy({
      by: ['day'],
      where: { userId, day: { in: week } },
      _sum: { amount: true },
    }),
    prisma.xpEvent.findMany({ where: { userId, day: today }, select: { reason: true } }),
  ])
  const xpByDay = new Map(byDay.map((d) => [d.day, d._sum.amount ?? 0]))
  const todayXp = xpByDay.get(today) ?? 0

  const count = (pred: (r: string) => boolean) => todayEvents.filter((e) => pred(e.reason)).length

  return {
    xp: p.xp,
    ...levelFor(p.xp),
    streak,
    longestStreak: p.longestStreak,
    activeToday: p.lastActiveDay === today,
    // Active yesterday but not yet today: the streak ends at midnight.
    streakAtRisk: p.lastActiveDay === yesterday && p.currentStreak > 0,
    todayXp,
    dailyGoal: p.dailyGoal,
    timezone: p.timezone,
    activeRoadmap: p.activeRoadmap,
    paths: p.paths,
    careerGoal: p.careerGoal,
    onboarded: p.onboardedAt !== null,
    week: week.map((day) => ({ day, xp: xpByDay.get(day) ?? 0 })),
    quests: [
      { id: 'goal', title: `Earn ${p.dailyGoal} XP`, progress: Math.min(todayXp, p.dailyGoal), target: p.dailyGoal },
      { id: 'learn', title: 'Finish a roadmap topic', progress: Math.min(count((r) => r === 'NODE_DONE'), 1), target: 1 },
      { id: 'pipeline', title: 'Log or advance an application', progress: Math.min(count((r) => r.startsWith('APP_')), 1), target: 1 },
    ],
  }
}
