// Where the personalized roadmaps get their facts: the skills in your resume,
// the skills your applications ask for, and what the market asks for.

import fs from 'fs'
import path from 'path'
import { Prisma } from '@prisma/client'
import { prisma } from '../lib/prisma'
import type { Roadmap } from '../data/roadmaps'
import { CATALOG_UPDATED, DetectedSkill, extractSkills } from './skills'

export const RESUME_DIR = path.join(__dirname, '../../uploads/resumes')

// ── Skill rows ─────────────────────────────────────────────────────────────

async function skillIds(skills: DetectedSkill[]) {
  const ids = new Map<string, string>()
  for (const s of skills) {
    const row = await prisma.skill.upsert({
      where: { name: s.name },
      update: {},
      create: { name: s.name, category: s.category },
    })
    ids.set(s.name, row.id)
  }
  return ids
}

// ── Jobs ───────────────────────────────────────────────────────────────────

export async function tagJobSkills(job: { id: string; title: string; description: string | null; tags: string | null }) {
  const found = extractSkills(`${job.title}\n${job.tags ?? ''}\n${job.description ?? ''}`)
  const ids = await skillIds(found)
  // Add only: never remove skills a job already has. Seeded and imported
  // jobs can carry curated skills their (often missing) text does not name.
  const [created] = await prisma.$transaction([
    prisma.jobSkill.createMany({
      data: [...ids.values()].map((skillId) => ({ jobId: job.id, skillId })),
      skipDuplicates: true,
    }),
    prisma.job.update({ where: { id: job.id }, data: { skillsTaggedAt: new Date() } }),
  ])
  return created.count
}

// Tag every job skill detection has not looked at yet (jobs stored before
// it existed, or by a path that skipped it).
export async function backfillJobSkills() {
  let tagged = 0
  for (;;) {
    const jobs = await prisma.job.findMany({
      where: { OR: [{ skillsTaggedAt: null }, { skillsTaggedAt: { lt: CATALOG_UPDATED } }] },
      select: { id: true, title: true, description: true, tags: true },
      take: 100,
    })
    if (jobs.length === 0) break
    for (const job of jobs) if ((await tagJobSkills(job)) > 0) tagged++
  }
  return tagged
}

// ── Resume ─────────────────────────────────────────────────────────────────

export async function resumeText(fileName: string) {
  const filePath = path.join(RESUME_DIR, fileName)
  if (!fs.existsSync(filePath)) return null
  const ext = path.extname(fileName).toLowerCase()
  try {
    if (ext === '.pdf') {
      const { PDFParse } = await import('pdf-parse')
      const parser = new PDFParse({ data: fs.readFileSync(filePath) })
      try {
        return (await parser.getText()).text
      } finally {
        await parser.destroy()
      }
    }
    if (ext === '.docx') {
      const mammoth = await import('mammoth')
      return (await mammoth.extractRawText({ path: filePath })).value
    }
  } catch (err) {
    console.error('[resume] could not read', fileName, err)
  }
  // Old .doc files are not readable without extra tools.
  return null
}

// Reads the resume, stores its text and skills, and keeps the profile's
// resume-sourced skills in step with it. Skills the user added by hand or
// earned on a roadmap are never removed here.
export async function scanResume(userId: string) {
  const profile = await prisma.userProfile.findUnique({ where: { userId } })
  if (!profile?.resumePath) return null
  const text = await resumeText(profile.resumePath)
  const found = extractSkills(text)
  const ids = await skillIds(found)

  await prisma.$transaction([
    prisma.userProfile.update({
      where: { userId },
      data: { resumeText: text ?? '', resumeSkills: found.map((f) => f.name) },
    }),
    prisma.userSkill.deleteMany({
      where: { userId, source: 'RESUME', skillId: { notIn: [...ids.values()] } },
    }),
    prisma.userSkill.createMany({
      data: [...ids.values()].map((skillId) => ({ userId, skillId, level: 'INTERMEDIATE' as const, source: 'RESUME' as const })),
      skipDuplicates: true,
    }),
  ])
  return { readable: text !== null, skills: found.map((f) => f.name) }
}

export async function clearResumeSkills(userId: string) {
  await prisma.userSkill.deleteMany({ where: { userId, source: 'RESUME' } })
}

// ── Applications ───────────────────────────────────────────────────────────

export interface AppSkills { id: string; jobTitle: string; company: string; stage: string; skills: Set<string> }

// Skills each application asks for: its pasted description, its title, and
// the scraped posting it came from (linked, or matched by URL).
export async function applicationSkills(userId: string): Promise<AppSkills[]> {
  const apps = await prisma.application.findMany({
    where: { userId, stage: { not: 'WITHDRAWN' } },
    select: {
      id: true, jobTitle: true, company: true, stage: true, description: true, jobUrl: true,
      job: { select: { jobSkills: { select: { skill: { select: { name: true } } } } } },
    },
  })

  const urls = apps.filter((a) => !a.job && a.jobUrl).map((a) => a.jobUrl!)
  const byUrl = new Map<string, string[]>()
  if (urls.length) {
    const jobs = await prisma.job.findMany({
      where: { OR: [{ applyUrl: { in: urls } }, { sourceUrl: { in: urls } }] },
      select: { applyUrl: true, sourceUrl: true, jobSkills: { select: { skill: { select: { name: true } } } } },
    })
    for (const j of jobs) {
      const names = j.jobSkills.map((js) => js.skill.name)
      if (j.applyUrl) byUrl.set(j.applyUrl, names)
      if (j.sourceUrl) byUrl.set(j.sourceUrl, names)
    }
  }

  return apps.map((a) => {
    const skills = new Set(extractSkills(`${a.jobTitle}\n${a.description ?? ''}`).map((s) => s.name))
    for (const js of a.job?.jobSkills ?? []) skills.add(js.skill.name)
    for (const name of (a.jobUrl && byUrl.get(a.jobUrl)) || []) skills.add(name)
    return { id: a.id, jobTitle: a.jobTitle, company: a.company, stage: a.stage, skills }
  })
}

// ── Market ─────────────────────────────────────────────────────────────────

export interface MarketDemand { jobs: number; pct: Map<string, number> }

const MARKET_TTL = 10 * 60 * 1000
const marketCache = new Map<string, { at: number; value: MarketDemand }>()

// Share of recent postings for this roadmap's roles that name each skill.
export async function marketDemand(roadmap: Roadmap, days = 120): Promise<MarketDemand> {
  if (roadmap.roles.length === 0) return { jobs: 0, pct: new Map() }
  const cached = marketCache.get(roadmap.slug)
  if (cached && Date.now() - cached.at < MARKET_TTL) return cached.value

  // Whole words only: "ai" must not match "maintenance".
  const pattern = `\\m(${roadmap.roles.map((r) => r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\M`

  const count = async (since: Date) => {
    const [{ total }] = await prisma.$queryRaw<{ total: bigint }[]>`
      SELECT COUNT(*) AS total FROM jobs WHERE "postedAt" >= ${since} AND title ~* ${pattern}
    `
    return Number(total)
  }
  // Recent postings when there are enough of them, else everything stored
  // (the scrapers may not have run for a while).
  let since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
  let jobs = await count(since)
  if (jobs < 10) {
    since = new Date(0)
    jobs = await count(since)
  }

  const rows = await prisma.$queryRaw<{ name: string; count: bigint }[]>(Prisma.sql`
    SELECT s.name, COUNT(DISTINCT j.id) AS count
    FROM job_skills js
    JOIN skills s ON s.id = js."skillId"
    JOIN jobs j ON j.id = js."jobId"
    WHERE j."postedAt" >= ${since} AND j.title ~* ${pattern}
    GROUP BY s.name
  `)
  const pct = new Map(rows.map((r) => [r.name, jobs ? Math.round((Number(r.count) / jobs) * 100) : 0]))
  const value = { jobs, pct }
  marketCache.set(roadmap.slug, { at: Date.now(), value })
  return value
}

export function clearMarketCache() {
  marketCache.clear()
}
