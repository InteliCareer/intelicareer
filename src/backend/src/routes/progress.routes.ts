import { Router, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth'
import { findRoadmap, suggestRoadmap } from '../data/roadmaps'
import { DAILY_GOALS, getProgress, isValidTimeZone, progressSummary } from '../services/progress'

const router = Router()
router.use(requireAuth)

const dailyGoal = z.number().int().refine((n) => (DAILY_GOALS as readonly number[]).includes(n), {
  message: `dailyGoal must be one of ${DAILY_GOALS.join(', ')}`,
})
const timezone = z.string().max(64).refine(isValidTimeZone, { message: 'Unknown time zone' })
const roadmap = z.string().refine((s) => !!findRoadmap(s), { message: 'Unknown roadmap' })
// What Home shows: one roadmap, or "crossover" for all followed paths together.
const active = z.string().refine((s) => s === 'crossover' || !!findRoadmap(s), { message: 'Unknown roadmap' })
const paths = z.array(roadmap).max(6).transform((xs) => [...new Set(xs)])

router.get('/me', async (req: AuthRequest, res: Response) => {
  return res.json(await progressSummary(req.userId!))
})

router.put('/settings', async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    dailyGoal: dailyGoal.optional(),
    timezone: timezone.optional(),
    activeRoadmap: active.optional(),
    paths: paths.optional(),
  })
  const result = schema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.flatten() })

  const current = await getProgress(req.userId!)
  const data = { ...result.data }
  const followed = data.paths ?? current.paths
  // Showing a roadmap means following it; "crossover" needs two paths.
  if (data.activeRoadmap && data.activeRoadmap !== 'crossover' && !followed.includes(data.activeRoadmap)) {
    data.paths = [...followed, data.activeRoadmap]
  }
  const finalPaths = data.paths ?? current.paths
  const nextActive = data.activeRoadmap ?? current.activeRoadmap
  if (nextActive === 'crossover' && finalPaths.length < 2) data.activeRoadmap = finalPaths[0] ?? 'job-search'
  else if (nextActive && nextActive !== 'crossover' && !finalPaths.includes(nextActive)) {
    data.activeRoadmap = finalPaths.length >= 2 ? 'crossover' : finalPaths[0] ?? 'job-search'
  }
  await prisma.userProgress.update({ where: { userId: req.userId! }, data })
  return res.json(await progressSummary(req.userId!))
})

// The one-question-per-screen onboarding posts everything at the end.
router.post('/onboarding', async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    careerGoal: z.enum(['first-job', 'switch', 'level-up', 'return']),
    targetRole: z.string().min(2).max(120),
    yearsExperience: z.number().int().min(0).max(60),
    isRemotePreferred: z.boolean(),
    targetLocation: z.string().max(120).optional(),
    dailyGoal,
    timezone: timezone.optional(),
    activeRoadmap: roadmap.optional(),
    // Several paths picked: Home shows them as one crossover plan.
    paths: paths.optional(),
  })
  const result = schema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.flatten() })

  const { careerGoal, dailyGoal: goal, timezone: tz, activeRoadmap, paths: picked, ...profile } = result.data
  const userId = req.userId!
  const first = activeRoadmap ?? picked?.[0] ?? suggestRoadmap(profile.targetRole)
  const followed = picked?.length ? picked : [first]
  const progressData = {
    careerGoal,
    dailyGoal: goal,
    paths: followed,
    activeRoadmap: followed.length >= 2 ? 'crossover' : first,
    onboardedAt: new Date(),
    ...(tz && { timezone: tz }),
  }

  await prisma.$transaction([
    prisma.userProfile.upsert({
      where: { userId },
      update: profile,
      create: { userId, ...profile },
    }),
    prisma.userProgress.upsert({
      where: { userId },
      update: progressData,
      create: { userId, ...progressData },
    }),
  ])
  return res.json(await progressSummary(userId))
})

export default router
