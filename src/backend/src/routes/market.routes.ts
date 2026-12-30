import { Router, Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth'
import { ROADMAPS, findRoadmap } from '../data/roadmaps'
import { marketDemand } from '../services/skillSignals'
import { catalogSkill } from '../services/skills'

const router = Router()

// A role like "Backend Engineer" matches titles containing each word
// ("Senior Backend Software Engineer"), not only the exact phrase.
const roleWords = (role: string) => role.toLowerCase().split(/[^a-z0-9+#.]+/).filter((w) => w.length > 1)
const rolePatterns = (role: string) => {
  const words = roleWords(role)
  return words.length ? words.map((w) => `\\m${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) : ['.']
}
const roleWhere = (role: string) => ({ AND: roleWords(role).map((w) => ({ title: { contains: w, mode: 'insensitive' as const } })) })

// Top skills for a given role (public)
router.get('/top-skills', async (req: Request, res: Response) => {
  const role = (req.query.role as string) || 'Backend Engineer'
  const days = parseInt((req.query.days as string) || '90', 10)
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

  const results = await prisma.$queryRaw<{ skill_name: string; category: string; count: bigint }[]>`
    SELECT s.name AS skill_name, s.category, COUNT(DISTINCT js."jobId") AS count
    FROM job_skills js
    JOIN skills s ON s.id = js."skillId"
    JOIN jobs j ON j.id = js."jobId"
    WHERE j."postedAt" >= ${since}
      AND j.title ~* ALL(${rolePatterns(role)})
    GROUP BY s.name, s.category
    ORDER BY count DESC
    LIMIT 15
  `

  return res.json(
    results.map((r) => ({
      skill: r.skill_name,
      category: r.category,
      count: Number(r.count),
    }))
  )
})

// Recent jobs (public)
router.get('/recent-jobs', async (req: Request, res: Response) => {
  const role = (req.query.role as string) || ''
  const isRemote = req.query.remote === 'true'
  const limit = Math.min(parseInt((req.query.limit as string) || '20', 10), 50)

  const jobs = await prisma.job.findMany({
    where: {
      ...(role && roleWhere(role)),
      ...(isRemote && { isRemote: true }),
    },
    include: {
      jobSkills: { include: { skill: true }, take: 8 },
    },
    orderBy: { postedAt: 'desc' },
    take: limit,
  })
  return res.json(jobs)
})

// Hiring volume over time
router.get('/hiring-volume', async (req: Request, res: Response) => {
  const role = (req.query.role as string) || ''
  const days = parseInt((req.query.days as string) || '60', 10)
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

  const results = await prisma.$queryRaw<{ day: Date; count: bigint }[]>`
    SELECT DATE_TRUNC('day', "postedAt") AS day, COUNT(*) AS count
    FROM jobs
    WHERE "postedAt" >= ${since}
      AND title ~* ALL(${rolePatterns(role)})
    GROUP BY DATE_TRUNC('day', "postedAt")
    ORDER BY day ASC
  `
  return res.json(results.map((r) => ({ day: r.day, count: Number(r.count) })))
})

// Salary ranges
router.get('/salary-ranges', async (req: Request, res: Response) => {
  const role = (req.query.role as string) || ''
  const days = parseInt((req.query.days as string) || '90', 10)
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

  const results = await prisma.$queryRaw<{
    title: string
    avg_min: number
    avg_max: number
    sample_count: bigint
  }[]>`
    SELECT
      title,
      ROUND(AVG("salaryMin")) AS avg_min,
      ROUND(AVG("salaryMax")) AS avg_max,
      COUNT(*) AS sample_count
    FROM jobs
    WHERE "postedAt" >= ${since}
      AND "salaryMin" IS NOT NULL
      AND "salaryMax" IS NOT NULL
      AND title ~* ALL(${rolePatterns(role)})
    GROUP BY title
    ORDER BY avg_max DESC
    LIMIT 10
  `
  return res.json(
    results.map((r) => ({
      title: r.title,
      avgMin: Number(r.avg_min),
      avgMax: Number(r.avg_max),
      sampleCount: Number(r.sample_count),
    }))
  )
})

// Skill gap analysis (authenticated)
router.get('/skill-gap', requireAuth, async (req: AuthRequest, res: Response) => {
  const role = (req.query.role as string) || 'Backend Engineer'
  const days = parseInt((req.query.days as string) || '90', 10)
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

  // Get total jobs for this role
  const totalJobs = await prisma.job.count({
    where: {
      postedAt: { gte: since },
      ...roleWhere(role),
    },
  })

  // Get market skill demand
  const marketSkills = await prisma.$queryRaw<{ skill_id: string; skill_name: string; category: string; count: bigint }[]>`
    SELECT s.id AS skill_id, s.name AS skill_name, s.category, COUNT(DISTINCT js."jobId") AS count
    FROM job_skills js
    JOIN skills s ON s.id = js."skillId"
    JOIN jobs j ON j.id = js."jobId"
    WHERE j."postedAt" >= ${since}
      AND j.title ~* ALL(${rolePatterns(role)})
    GROUP BY s.id, s.name, s.category
    ORDER BY count DESC
    LIMIT 20
  `

  // Get user's skills
  const userSkills = await prisma.userSkill.findMany({
    where: { userId: req.userId },
    select: { skillId: true, level: true },
  })
  const userSkillIds = new Set(userSkills.map((us) => us.skillId))

  const result = marketSkills.map((ms) => ({
    skillId: ms.skill_id,
    skill: ms.skill_name,
    category: ms.category,
    count: Number(ms.count),
    demandPct: totalJobs > 0 ? Math.round((Number(ms.count) / totalJobs) * 100) : 0,
    hasSkill: userSkillIds.has(ms.skill_id),
  }))

  const gaps = result.filter((r) => !r.hasSkill)
  const strengths = result.filter((r) => r.hasSkill)
  const coverageScore = totalJobs > 0 ? Math.round((strengths.length / result.length) * 100) : 0

  return res.json({ role, totalJobs, coverageScore, gaps, strengths, all: result })
})

// Skill gap for a technical area (frontend, backend, data-ml): the same
// market numbers the roadmaps use, against every skill on your profile.
router.get('/skill-gap/area', requireAuth, async (req: AuthRequest, res: Response) => {
  const progress = await prisma.userProgress.findUnique({ where: { userId: req.userId! }, select: { activeRoadmap: true, paths: true } })
  const technical = ROADMAPS.filter((r) => r.roles.length > 0)
  const followed = [progress?.activeRoadmap, ...(progress?.paths ?? [])]
  const roadmap = findRoadmap(String(req.query.area || '')) ?? technical.find((r) => followed.includes(r.slug)) ?? technical[0]
  const [demand, mine] = await Promise.all([
    marketDemand(roadmap),
    prisma.userSkill.findMany({ where: { userId: req.userId! }, select: { skill: { select: { name: true } } } }),
  ])
  const have = new Set(mine.map((m) => m.skill.name))
  const all = [...demand.pct.entries()]
    .filter(([, pct]) => pct > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([skill, demandPct]) => ({ skill, category: catalogSkill(skill)?.category ?? 'OTHER', demandPct, hasSkill: have.has(skill) }))
  const strengths = all.filter((s) => s.hasSkill)
  return res.json({
    area: roadmap.slug,
    areas: technical.map((r) => ({ slug: r.slug, title: r.title })),
    totalJobs: demand.jobs,
    coverageScore: all.length ? Math.round((strengths.length / all.length) * 100) : 0,
    gaps: all.filter((s) => !s.hasSkill),
    strengths,
    all,
  })
})

export default router
