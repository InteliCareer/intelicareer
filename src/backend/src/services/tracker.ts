// Keeps Find jobs and the Applications tracker in step for scraped jobs:
//   save for later  → a BOOKMARKED application
//   apply           → the application moves to APPLIED (or is created there)
//   unsave / skip   → a still-bookmarked application is removed
// and the other way round, when a linked application changes stage or is
// deleted in the tracker, the job's status on Find jobs follows.

import type { ApplicationStage, Job } from '@prisma/client'
import { prisma } from '../lib/prisma'
import { XP, safeAward } from './progress'

const ORDER: ApplicationStage[] = ['BOOKMARKED', 'APPLIED', 'SCREENING', 'INTERVIEWING', 'OFFER', 'ACCEPTED']

// Reaching a stage earns XP once per application, so dragging a card back
// and forth cannot farm it.
export async function rewardStage(userId: string, appId: string, stage: string | undefined) {
  if (stage && XP.STAGE[stage]) await safeAward(userId, 'APP_STAGE', `${appId}:${stage}`, XP.STAGE[stage])
}

async function linkedApplication(userId: string, job: Pick<Job, 'id' | 'applyUrl' | 'sourceUrl'>) {
  const urls = [job.applyUrl, job.sourceUrl].filter((u): u is string => !!u)
  return prisma.application.findFirst({
    where: { userId, OR: [{ jobId: job.id }, ...(urls.length ? [{ jobUrl: { in: urls } }] : [])] },
    orderBy: { createdAt: 'asc' },
  })
}

// Creates the tracker entry for a job, or moves it forward to `stage`.
// Never moves an application backwards: a job already in interviews stays
// there when it is "applied" again.
export async function trackJob(userId: string, jobId: string, stage: 'BOOKMARKED' | 'APPLIED') {
  const job = await prisma.job.findUnique({ where: { id: jobId } })
  if (!job) return null
  const existing = await linkedApplication(userId, job)

  if (existing) {
    const ahead = ORDER.indexOf(existing.stage) >= ORDER.indexOf(stage) || existing.stage === 'REJECTED'
    const app = ahead && existing.jobId
      ? existing
      : await prisma.application.update({
          where: { id: existing.id },
          data: {
            jobId: job.id,
            description: existing.description ?? job.description,
            ...(!ahead && { stage, ...(stage === 'APPLIED' && { appliedAt: existing.appliedAt ?? new Date() }) }),
          },
        })
    if (!ahead) await rewardStage(userId, app.id, stage)
    return app
  }

  const app = await prisma.application.create({
    data: {
      userId,
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      location: job.location,
      isRemote: job.isRemote,
      jobUrl: job.applyUrl || job.sourceUrl,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      currency: job.currency ?? undefined,
      description: job.description,
      stage,
      priority: job.visaSponsorship ? 'HIGH' : 'MEDIUM',
      appliedAt: stage === 'APPLIED' ? new Date() : null,
    },
  })
  // Keyed by job, so saving and unsaving the same job cannot farm XP.
  await safeAward(userId, 'APP_CREATED', `job:${job.id}`, XP.APP_CREATED)
  await rewardStage(userId, app.id, stage)
  return app
}

// Unsave or skip: drop the tracker entry while it is only a bookmark with
// nothing the user wrote on it. Anything further along stays.
export async function untrackBookmark(userId: string, jobId: string) {
  const job = await prisma.job.findUnique({ where: { id: jobId }, select: { id: true, applyUrl: true, sourceUrl: true } })
  if (!job) return
  const app = await linkedApplication(userId, job)
  if (!app || app.stage !== 'BOOKMARKED') return
  const [notes, contacts] = await Promise.all([
    prisma.applicationNote.count({ where: { applicationId: app.id } }),
    prisma.applicationContact.count({ where: { applicationId: app.id } }),
  ])
  if (notes === 0 && contacts === 0) await prisma.application.delete({ where: { id: app.id } })
}

// Tracker → Find jobs: a linked application's stage sets the job's status.
export async function syncJobStatus(userId: string, jobId: string | null, stage: ApplicationStage | null) {
  if (!jobId) return
  const key = { jobId_userId: { jobId, userId } }
  if (stage === null) {
    // Application deleted: a saved job goes back to the list; an applied one
    // stays applied (it was sent).
    await prisma.autoApply.deleteMany({ where: { jobId, userId, status: 'saved' } })
    return
  }
  const status = stage === 'BOOKMARKED' ? 'saved' : stage === 'WITHDRAWN' ? null : 'applied'
  if (!status) return
  await prisma.autoApply.upsert({
    where: key,
    update: { status, ...(status === 'applied' && { appliedAt: new Date() }) },
    create: { jobId, userId, status, method: 'tracker', ...(status === 'applied' && { appliedAt: new Date() }) },
  })
}
