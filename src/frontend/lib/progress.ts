'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { progressApi, roadmapsApi } from '@/lib/api'
import { useLocaleStore } from '@/lib/i18n'

export type NodeStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'SKIPPED'
export type RoadmapColor = 'violet' | 'coral' | 'teal' | 'sun' | 'sky' | 'rose' | 'indigo' | 'lime'

export interface Quest { id: string; title: string; progress: number; target: number }

export interface Progress {
  xp: number
  level: number
  intoLevel: number
  levelSize: number
  streak: number
  longestStreak: number
  activeToday: boolean
  streakAtRisk: boolean
  todayXp: number
  dailyGoal: number
  timezone: string
  activeRoadmap: string | null
  // Roadmaps the user follows; two or more can be studied as a crossover.
  paths: string[]
  careerGoal: string | null
  onboarded: boolean
  week: { day: string; xp: number }[]
  quests: Quest[]
}

// What the personalized roadmap was built from.
export interface Personal {
  resume: { uploaded: boolean; readable: boolean; skills: number }
  applications: { total: number; withSkills: number; matching: number }
  market: { jobs: number }
  known: number
  focus: number
  hidden: number
}

export interface RoadmapSummary {
  slug: string
  title: string
  tagline: string
  color: RoadmapColor
  roles: string[]
  sections: number
  total: number
  done: number
  personal: Personal
  stacks: string[]
  // One line on what the job is, per language.
  about: Record<'en' | 'pt-BR', string> | null
}

export interface RoleAbout {
  role: string
  day: { when: string; what: string }[]
  workWith: string[]
  titles: string[]
  fit: string[]
  firstProject: string
}

export interface Combo {
  paths: string[]
  title: Record<'en' | 'pt-BR', string>
  why: Record<'en' | 'pt-BR', string>
  apps: number
  following: number
}

export const CROSSOVER = 'crossover'

export type Known = 'RESUME' | 'MANUAL' | 'ROADMAP'

export interface ChoiceOption {
  slug: string
  title: string
  skill: string
  apps: number
  marketPct: number | null
  known: Known | null
}

export interface RoadmapNode {
  slug: string
  title: string
  summary: string
  resources: { label: string; url: string }[]
  xp: number
  optional?: boolean
  skill?: { name: string; category: string }
  status: NodeStatus
  // You already have the skill (from your resume, profile or another roadmap).
  known: Known | null
  // How many of your applications, and what share of market postings, ask for it.
  apps: number
  marketPct: number | null
  focus: boolean
  // Optional and nothing points at it: left off the path.
  hidden: boolean
  reason: string | null
  choice?: { node: string; chosen: string; manual: boolean; reason: string; options: ChoiceOption[] }
  extra?: boolean
  // Crossover plans: where the topic lives, every roadmap it counts on, and
  // bridge projects that join two paths.
  origin?: { roadmap: string; node: string }
  refs?: { roadmap: string; node: string }[]
  bridge?: boolean
}

export interface RoadmapSection {
  slug: string
  title: string
  blurb: string
  nodes: RoadmapNode[]
  personal?: boolean
  origin?: { roadmap: string; title: string }
  kind?: 'shared' | 'stage' | 'bridges' | 'extras'
}

export interface Roadmap {
  slug: string
  title: string
  tagline: string
  color: RoadmapColor
  sections: RoadmapSection[]
  personal: Personal
  about?: Record<'en' | 'pt-BR', RoleAbout> | null
  // Crossover only: the roadmaps combined.
  paths?: { slug: string; title: string; color: RoadmapColor }[]
}

// A choice topic keeps its key while its stack changes. In a crossover the
// key also carries the roadmap, since two paths can both have a "language".
export const topicKey = (node: RoadmapNode) =>
  node.origin ? `${node.origin.roadmap}~${node.choice?.node ?? node.origin.node}` : node.choice?.node ?? node.slug

export function findTopic(roadmap: Roadmap | undefined, key: string) {
  for (const section of roadmap?.sections ?? []) {
    const node = section.nodes.find((n) => topicKey(n) === key)
    if (node) return { section, node }
  }
  return null
}

// Short tag for a focus topic.
export function focusLabel(n: RoadmapNode) {
  if (n.apps > 0) return 'In your applications'
  if ((n.marketPct ?? 0) > 0) return 'In demand'
  return 'For your pipeline'
}

export const KNOWN_LABEL: Record<Known, string> = {
  RESUME: 'From your resume',
  MANUAL: 'On your profile',
  ROADMAP: 'Learned on another roadmap',
}

export function useProgress() {
  return useQuery<Progress>({
    queryKey: ['progress'],
    queryFn: () => progressApi.me().then((r) => r.data),
    staleTime: 10_000,
  })
}

export function useRoadmaps() {
  return useQuery<RoadmapSummary[]>({
    queryKey: ['roadmaps'],
    queryFn: () => roadmapsApi.list().then((r) => r.data),
  })
}

export function useRoadmap(slug: string | null | undefined, paths?: string[]) {
  const locale = useLocaleStore((s) => s.locale)
  const crossover = slug === CROSSOVER
  return useQuery<Roadmap>({
    queryKey: crossover ? ['roadmap', CROSSOVER, locale, paths?.join(',') ?? ''] : ['roadmap', slug],
    queryFn: () => (crossover ? roadmapsApi.crossover(locale, paths) : roadmapsApi.get(slug!)).then((r) => r.data),
    enabled: !!slug,
  })
}

export function useCombos() {
  return useQuery<Combo[]>({ queryKey: ['combos'], queryFn: () => roadmapsApi.combos().then((r) => r.data) })
}

// Follow or unfollow roadmaps, or pick what Home shows.
export function useSetPaths() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: { paths?: string[]; activeRoadmap?: string }) => progressApi.settings(data).then((r) => r.data as Progress),
    onSuccess: (data) => {
      qc.setQueryData(['progress'], data)
      for (const key of [['roadmap'], ['roadmaps'], ['combos']]) qc.invalidateQueries({ queryKey: key })
    },
  })
}

export function useSetNodeStatus(slug: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ node, status }: { node: string; status: NodeStatus }) =>
      roadmapsApi.setStatus(slug, node, status).then((r) => r.data),
    onSuccess: (data) => {
      qc.setQueryData(['progress'], data.progress)
      // A crossover topic also changes the roadmaps it came from.
      qc.invalidateQueries({ queryKey: ['roadmap'] })
      qc.invalidateQueries({ queryKey: ['roadmaps'] })
      qc.invalidateQueries({ queryKey: ['user-skills'] })
      qc.invalidateQueries({ queryKey: ['skill-gap'] })
    },
  })
}

export function useChooseStack(slug: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ node, option }: { node: string; option: string | null }) =>
      roadmapsApi.choose(slug, node, option).then((r) => r.data as Roadmap),
    onSuccess: (data) => {
      qc.setQueryData(['roadmap', slug], data)
      qc.invalidateQueries({ queryKey: ['roadmaps'] })
      qc.invalidateQueries({ queryKey: ['roadmap', CROSSOVER] })
    },
  })
}

// Is this topic still something to do on the path? Known skills and
// optional topics nothing asks for are passed by.
export const isOpen = (n: RoadmapNode) =>
  n.status !== 'DONE' && n.status !== 'SKIPPED' && !n.known && !n.hidden

// The step the path points at: something already started, else the first
// open topic, preferring one your applications or the market ask for within
// the earliest section that still has work.
export function currentNode(roadmap: Roadmap | undefined) {
  if (!roadmap) return null
  for (const section of roadmap.sections) {
    const started = section.nodes.find((n) => n.status === 'IN_PROGRESS' && !n.hidden)
    if (started) return { section, node: started }
  }
  for (const section of roadmap.sections) {
    const open = section.nodes.filter(isOpen)
    if (open.length) return { section, node: open.find((n) => n.focus) ?? open[0] }
  }
  return null
}

export const ROADMAP_COLORS: Record<RoadmapColor, { bg: string; soft: string; text: string; ledge: string; hex: string }> = {
  violet: { bg: 'bg-brand-500', soft: 'bg-brand-50', text: 'text-brand-700', ledge: '#4520a3', hex: '#7c4dff' },
  coral:  { bg: 'bg-coral-500', soft: 'bg-coral-50', text: 'text-coral-700', ledge: '#c23b2a', hex: '#ff6b57' },
  teal:   { bg: 'bg-mint-500',  soft: 'bg-mint-50',  text: 'text-mint-700',  ledge: '#0f7d65', hex: '#2bc4a0' },
  sun:    { bg: 'bg-sun-500',   soft: 'bg-sun-50',   text: 'text-sun-700',   ledge: '#b07a00', hex: '#ffc53d' },
  sky:    { bg: 'bg-sky-500',   soft: 'bg-sky-50',   text: 'text-sky-700',   ledge: '#0369a1', hex: '#0ea5e9' },
  rose:   { bg: 'bg-rose-500',  soft: 'bg-rose-50',  text: 'text-rose-700',  ledge: '#be123c', hex: '#f43f5e' },
  indigo: { bg: 'bg-indigo-500', soft: 'bg-indigo-50', text: 'text-indigo-700', ledge: '#3730a3', hex: '#6366f1' },
  lime:   { bg: 'bg-lime-500',  soft: 'bg-lime-50',  text: 'text-lime-700',  ledge: '#4d7c0f', hex: '#84cc16' },
}

// Mirrors suggestRoadmap on the server: the first roadmap whose role
// keywords appear in the target role, else the job-search path.
export function suggestRoadmap(roadmaps: RoadmapSummary[], targetRole: string) {
  const role = targetRole.toLowerCase()
  return roadmaps.find((r) => r.roles.some((k) => role.includes(k)))?.slug ?? 'job-search'
}
