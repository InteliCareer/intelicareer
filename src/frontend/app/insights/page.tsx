'use client'

import { useQuery } from '@tanstack/react-query'
import { userApi, marketApi } from '@/lib/api'
import { SKILL_CATEGORY_COLORS } from '@/lib/utils'
import { Zap, TrendingUp, Target, BookOpen, ArrowRight, Star } from 'lucide-react'
import { useT, type Vars } from '@/lib/i18n'
import { useProgress } from '@/lib/progress'

const LEARNING_RESOURCES: Record<string, string> = {
  'Kubernetes':      'https://kubernetes.io/docs/tutorials/',
  'AWS':             'https://aws.amazon.com/training/',
  'Docker':          'https://docs.docker.com/get-started/',
  'TypeScript':      'https://www.typescriptlang.org/docs/',
  'React':           'https://react.dev/learn',
  'PostgreSQL':      'https://www.postgresql.org/docs/',
  'Redis':           'https://redis.io/docs/',
  'GraphQL':         'https://graphql.org/learn/',
  'Go':              'https://go.dev/learn/',
  'Python':          'https://docs.python.org/3/tutorial/',
  'System Design':   'https://github.com/donnemartin/system-design-primer',
  'CI/CD':           'https://www.atlassian.com/continuous-delivery',
  'Terraform':       'https://developer.hashicorp.com/terraform/tutorials',
}

export default function InsightsPage() {
  const { data: profile } = useQuery({
    queryKey: ['user-profile'],
    queryFn: () => userApi.me().then((r) => r.data),
  })

  const { data: userSkills = [] } = useQuery({
    queryKey: ['user-skills'],
    queryFn: () => userApi.skills().then((r) => r.data),
  })

  const { t } = useT()
  const { data: progress } = useProgress()
  // Same per-area market data as the roadmaps and Profile → Skill gap. The
  // free-text target role rarely matches job titles word for word.
  const area = progress?.activeRoadmap && progress.activeRoadmap !== 'job-search' ? progress.activeRoadmap : undefined
  const { data: gapData, isLoading } = useQuery({
    queryKey: ['skill-gap', 'area', area],
    queryFn: () => marketApi.skillGapArea(area).then((r) => r.data),
  })
  const areaTitle: string = gapData?.areas?.find((a: { slug: string }) => a.slug === gapData.area)?.title ?? 'Backend'
  const targetRole = t('{area} developer', { area: t(areaTitle) })

  const topGaps = gapData?.gaps?.slice(0, 5) ?? []
  const strengths = gapData?.strengths ?? []
  const coverageScore = gapData?.coverageScore ?? 0

  // Generate insights from real data
  const insights = generateInsights({
    coverageScore,
    topGaps,
    strengths,
    targetRole,
    skillCount: userSkills.length,
    areaSlug: gapData?.area ?? 'backend',
    t,
  })

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-28 pt-6 sm:px-8 sm:pt-8">
      <div>
        <h1 className="page-title">{t('Insights')}</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {t('Personalized analysis for')}{' '}
          <span className="text-brand-600 font-medium">{targetRole}</span>
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64 text-gray-500">
          {t('Generating insights…')}
        </div>
      ) : (
        <>
          {/* Score overview */}
          <div className="card p-6">
            <div className="flex items-center gap-6">
              <div className="relative w-24 h-24 shrink-0">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#ffffff" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke={coverageScore >= 70 ? '#10b981' : coverageScore >= 40 ? '#f59e0b' : '#ef4444'}
                    strokeWidth="3"
                    strokeDasharray={`${coverageScore} ${100 - coverageScore}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-xl font-bold ${coverageScore >= 70 ? 'text-emerald-600' : coverageScore >= 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {coverageScore}%
                  </span>
                </div>
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {coverageScore >= 70 ? t('Strong profile') : coverageScore >= 40 ? t('Developing profile') : t('Early-stage profile')}
                </h2>
                <p className="text-sm text-gray-600 mt-1 max-w-md">
                  {insights.summary}
                </p>
                <div className="flex gap-4 mt-3">
                  <div className="text-center">
                    <div className="text-lg font-bold text-emerald-600">{strengths.length}</div>
                    <div className="text-xs text-gray-500">Strengths</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-red-600">{topGaps.length}</div>
                    <div className="text-xs text-gray-500">Key Gaps</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-brand-600">{userSkills.length}</div>
                    <div className="text-xs text-gray-500">{t('Total skills')}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action items */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Next steps */}
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Target className="w-4 h-4 text-brand-600" /> {t('Priority actions')}
              </h2>
              <div className="space-y-3">
                {insights.actions.map((action, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-brand-100 border border-brand-200 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-[10px] font-bold text-brand-600">{i + 1}</span>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">{action}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Skills to learn */}
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-violet-600" /> {t('Skills to learn next')}
              </h2>
              <div className="space-y-3">
                {topGaps.slice(0, 4).map((gap: { skill: string; category: string; demandPct: number }) => (
                  <div key={gap.skill} className="flex items-center gap-3 group">
                    <span className={`badge text-[11px] ${SKILL_CATEGORY_COLORS[gap.category] || SKILL_CATEGORY_COLORS.OTHER}`}>
                      {gap.skill}
                    </span>
                    <div className="flex-1">
                      <div className="h-1 bg-surface-elevated rounded-full overflow-hidden">
                        <div className="h-1 bg-brand-600 rounded-full" style={{ width: `${gap.demandPct}%` }} />
                      </div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{t('{n}% of job postings ask for this', { n: gap.demandPct })}</div>
                    </div>
                    {LEARNING_RESOURCES[gap.skill] ? (
                      <a
                        href={LEARNING_RESOURCES[gap.skill]}
                        target="_blank" rel="noreferrer"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <ArrowRight className="w-3.5 h-3.5 text-brand-600" />
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Strengths */}
          {strengths.length > 0 && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-600" /> {t('Your market strengths')}
              </h2>
              <div className="flex flex-wrap gap-2">
                {strengths.map((s: { skill: string; category: string; demandPct: number }) => (
                  <div key={s.skill} className="flex items-center gap-1.5">
                    <span className={`badge text-[11px] ${SKILL_CATEGORY_COLORS[s.category] || SKILL_CATEGORY_COLORS.OTHER}`}>
                      {s.skill}
                    </span>
                    <span className="text-[10px] text-emerald-600">{s.demandPct}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Career path suggestions */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" /> {t('Career path suggestions')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {insights.paths.map((path, i) => (
                <div key={i} className="bg-surface-elevated rounded-lg p-4 border border-surface-border">
                  <div className="text-sm font-semibold text-gray-800">{path.title}</div>
                  <div className="text-xs text-gray-500 mt-1">{path.description}</div>
                  <div className="flex items-center gap-1 mt-2">
                    <div className="flex-1 h-1 bg-surface-muted rounded-full overflow-hidden">
                      <div className="h-1 bg-brand-500 rounded-full" style={{ width: `${path.match}%` }} />
                    </div>
                    <span className="text-[10px] text-brand-600 shrink-0">{t('{n}% match', { n: path.match })}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function generateInsights({
  coverageScore, topGaps, strengths, targetRole, skillCount, areaSlug, t,
}: {
  coverageScore: number
  topGaps: { skill: string; demandPct: number }[]
  strengths: { skill: string; demandPct: number }[]
  targetRole: string
  skillCount: number
  areaSlug: string
  t: (s: string, v?: Vars) => string
}) {
  const and = (xs: string[]) => xs.join(t(' and '))
  const summary =
    coverageScore >= 70
      ? t('You cover {n}% of the top skills for {role}. You are well-positioned. Focus on depth and applying.', { n: coverageScore, role: targetRole })
      : coverageScore >= 40
      ? t('You cover {n}% of the skills asked for. {skill} would make a real difference.', { n: coverageScore, skill: topGaps[0]?.skill || t('Key skills') })
      : t('You cover {n}% of the skills. Building {skills} should be your priority.', { n: coverageScore, skills: and(topGaps.slice(0, 2).map((g) => g.skill)) })

  const actions: string[] = []
  if (topGaps[0]) actions.push(t('Learn {skill}: {n}% of {role} postings ask for it.', { skill: topGaps[0].skill, n: topGaps[0].demandPct, role: targetRole }))
  if (topGaps[1]) actions.push(t('Add {skill} to your skills: a high-leverage gap for this role.', { skill: topGaps[1].skill }))
  if (skillCount < 5) actions.push(t('Add more skills to your profile for a more accurate gap analysis.'))
  actions.push(t('Apply to at least 5 positions a week and track them in Applications.'))
  if (strengths.length > 0) actions.push(t('Put {skills} up front on your resume: they’re in high demand.', { skills: and(strengths.slice(0, 2).map((s) => s.skill)) }))

  const adjacent: Record<string, string> = { backend: 'Full stack developer', frontend: 'Full stack developer', 'data-ml': 'Machine learning engineer' }
  const paths = [
    { title: targetRole, description: t('Your current target'), match: coverageScore },
    { title: t('Mid-level {role}', { role: targetRole }), description: t('Next career level'), match: Math.max(coverageScore - 20, 10) },
    { title: t(adjacent[areaSlug] ?? 'Full stack developer'), description: t('Adjacent role with high skill overlap'), match: Math.min(coverageScore + 10, 95) },
  ]

  return { summary, actions, paths }
}
