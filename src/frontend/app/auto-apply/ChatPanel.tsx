'use client'

import { useState, useRef, useEffect } from 'react'
import {
  Bot, User, Send, Loader2, Link2, Target, Sparkles, Award, Check,
} from 'lucide-react'
import { scraperApi, userApi } from '@/lib/api'
import {
  GRADE_STYLES, type Portal, type EvaluationData,
} from '@/lib/types'
import { useT } from '@/lib/i18n'

type Message =
  | { role: 'user'; text: string; id: string }
  | { role: 'assistant'; id: string; kind: 'text'; text: string }
  | { role: 'assistant'; id: string; kind: 'import'; job: { title: string; company: string; id: string }; evaluation?: EvaluationData }
  | { role: 'assistant'; id: string; kind: 'scan'; results: { company: string; ats: string; found: number; inserted: number }[]; totalNew: number }
  | { role: 'assistant'; id: string; kind: 'search'; query: string }
  | { role: 'assistant'; id: string; kind: 'error'; text: string }

const URL_RE = /\b(https?:\/\/[^\s]+)/i
const ATS_HOST_RE = /(greenhouse\.io|lever\.co|ashbyhq\.com)/i

function newId() { return Math.random().toString(36).slice(2) }

export default function ChatPanel({
  portals,
  onJobsUpdated,
  onSearchQuery,
}: {
  portals: Portal[]
  onJobsUpdated: () => void
  onSearchQuery: (q: string) => void
}) {
  const [messages, setMessages] = useState<Message[]>([])
  const { t } = useT()
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const introduced = useRef(false)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  // Every message is a command or a search. Role, experience and remote
  // preference come from onboarding and Profile → Settings: the assistant
  // used to ask for them itself, and with the resume and profile still
  // loading it saved whatever the user typed next as their target role.
  useEffect(() => {
    if (introduced.current) return
    introduced.current = true
    pushAssistant({ kind: 'text', text: 'Hi! Paste a job URL, type `scan ai`, `score my top match`, or just describe what you’re looking for. Matches use your resume and your Profile settings.' })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function push(msg: Message) {
    setMessages(prev => [...prev, msg])
  }
  type AssistantMsg = Extract<Message, { role: 'assistant' }>
  type AssistantBody = AssistantMsg extends infer M ? M extends AssistantMsg ? Omit<M, 'role' | 'id'> : never : never
  function pushAssistant(body: AssistantBody) {
    setMessages(prev => [...prev, { role: 'assistant', id: newId(), ...body } as Message])
  }

  async function handleSubmit(raw?: string) {
    const text = (raw ?? input).trim()
    if (!text || busy) return
    setInput('')
    push({ role: 'user', id: newId(), text })
    setBusy(true)
    try {
      await route(text)
    } catch (err: any) {
      push({ role: 'assistant', id: newId(), kind: 'error', text: err?.message || t('Something went wrong.') })
    }
    setBusy(false)
  }

  async function route(text: string) {
    const urlMatch = text.match(URL_RE)
    if (urlMatch && ATS_HOST_RE.test(urlMatch[1])) {
      return doImport(urlMatch[1])
    }

    const lower = text.toLowerCase().trim()

    // English and Portuguese command words.
    const scan = lower.match(/^(scan|escanear|varrer)\b/)
    if (scan) return doScan(text.slice(scan[0].length).trim())

    const score = lower.match(/^(score|avaliar|pontuar)\b/)
    if (score) {
      // "score my top match" / "avaliar minha melhor vaga" mean the best fit.
      const q = text.slice(score[0].length).trim().replace(/^(my top match|my best match|minha melhor vaga|melhor vaga)$/i, '')
      return doScoreFirst(q || undefined)
    }

    const find = lower.match(/^(find|search|show|buscar|procurar|encontrar|mostrar)\s+/)
    if (find) return doSearch(text.slice(find[0].length).trim())

    // Default: treat as a search query against the saved jobs.
    return doSearch(text)
  }

  async function doImport(url: string) {
    push({ role: 'assistant', id: newId(), kind: 'text', text: t('Importing from {host}…', { host: new URL(url).hostname }) })
    const { data } = await scraperApi.importUrl(url)
    const job = data.job
    let evaluation: EvaluationData | undefined
    try {
      const { data: evalResp } = await scraperApi.evaluate(job.id)
      evaluation = evalResp.evaluation
    } catch { /* scoring is best-effort */ }
    onJobsUpdated()
    push({
      role: 'assistant',
      id: newId(),
      kind: 'import',
      job: { id: job.id, title: job.title, company: job.company },
      evaluation,
    })
  }

  async function doScan(rest: string) {
    const tokens = resolveScanTokens(rest, portals)
    if (rest && tokens.length === 0) {
      push({ role: 'assistant', id: newId(), kind: 'error', text: t('No companies matched "{q}". Try: scan ai, scan anthropic openai, or scan all.', { q: rest }) })
      return
    }
    push({
      role: 'assistant', id: newId(), kind: 'text',
      text: tokens.length === 0
        ? t('Scanning all {n} company boards — this may take a moment…', { n: portals.length })
        : t('Scanning {n} company boards…', { n: tokens.length }),
    })
    const { data } = await scraperApi.scanPortals(tokens.length > 0 ? tokens : undefined)
    onJobsUpdated()
    push({ role: 'assistant', id: newId(), kind: 'scan', results: data.results, totalNew: data.totalNew })
  }

  async function doScoreFirst(q?: string) {
    // "Top match" means the best fit for your profile, not the newest job.
    const params: Record<string, string> = { limit: '1', match: 'true', status: 'ELIGIBLE' }
    if (q) params.search = q
    const { data } = await scraperApi.jobs(params)
    const top = data.jobs?.[0]
    if (!top) {
      push({ role: 'assistant', id: newId(), kind: 'error', text: q ? t('No jobs found matching "{q}".', { q }) : t('No jobs in your list yet.') })
      return
    }
    const { data: evalResp } = await scraperApi.evaluate(top.id)
    onJobsUpdated()
    push({
      role: 'assistant',
      id: newId(),
      kind: 'import',
      job: { id: top.id, title: top.title, company: top.company },
      evaluation: evalResp.evaluation,
    })
  }

  async function doSearch(q: string) {
    onSearchQuery(q)
    push({ role: 'assistant', id: newId(), kind: 'search', query: q })
  }

  const suggestions = [
    { label: t('Scan AI companies'), value: 'scan ai' },
    { label: t('Scan dev tools'),    value: 'scan devtools' },
    { label: t('Score my top match'), value: 'score' },
    { label: t('Find backend jobs'), value: 'find backend' },
  ]

  return (
    <div className="bg-surface-card border border-surface-border rounded-xl flex flex-col">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-surface-border">
        <Bot className="w-4 h-4 text-brand-600" />
        <h3 className="text-sm font-semibold text-gray-800">{t('Career assistant')}</h3>
        <span className="text-xs text-gray-500 ml-1">
          {t('paste a URL')} · <code className="text-gray-600">scan</code> · <code className="text-gray-600">score</code> · <code className="text-gray-600">find</code>
        </span>
      </div>

      <div ref={scrollRef} className="px-4 py-3 space-y-3 max-h-[420px] overflow-y-auto">
        {messages.map(m => <MessageRow key={m.id} msg={m} />)}
        {busy && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> {t('thinking…')}
          </div>
        )}
      </div>

      <div className="px-4 pt-0 pb-3 flex gap-1 flex-wrap">
        {suggestions.map(s => (
          <button
            key={s.value}
            onClick={() => handleSubmit(s.value)}
            disabled={busy}
            className="px-2.5 py-1 rounded-full text-[11px] bg-surface-elevated border border-surface-border text-gray-700 hover:border-brand-500 hover:text-brand-700 transition disabled:opacity-50"
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="px-3 pb-3 flex items-center gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit() } }}
          placeholder={t('Paste a URL, type a command, or just describe what you want…')}
          className="flex-1 px-3 py-2 bg-surface-elevated border border-surface-border rounded-lg text-sm text-gray-800 placeholder-gray-500 focus:outline-none focus:border-brand-500"
          disabled={busy}
        />
        <button
          onClick={() => handleSubmit()}
          disabled={busy || !input.trim()}
          className="flex items-center gap-1 px-3 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-sm font-medium transition disabled:opacity-50"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
    </div>
  )
}

// ── Message rendering ──────────────────────────────────────────────

function MessageRow({ msg }: { msg: Message }) {
  const { t } = useT()
  if (msg.role === 'user') {
    return (
      <div className="flex items-start gap-2 justify-end">
        <div className="max-w-[80%] px-3 py-2 rounded-lg bg-brand-50 border border-brand-200 text-sm text-gray-900">
          {msg.text}
        </div>
        <div className="w-6 h-6 rounded-full bg-surface-elevated border border-surface-border flex items-center justify-center shrink-0">
          <User className="w-3.5 h-3.5 text-gray-600" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-2">
      <div className="w-6 h-6 rounded-full bg-brand-100 border border-brand-200 flex items-center justify-center shrink-0">
        <Bot className="w-3.5 h-3.5 text-brand-600" />
      </div>
      <div className="flex-1 min-w-0">
        {msg.kind === 'text'    && <p className="text-sm text-gray-700">{t(msg.text)}</p>}
        {msg.kind === 'error'   && <p className="text-sm text-red-600">{t(msg.text)}</p>}
        {msg.kind === 'search'  && <SearchCard query={msg.query} />}
        {msg.kind === 'scan'    && <ScanCard results={msg.results} totalNew={msg.totalNew} />}
        {msg.kind === 'import'  && <ImportCard job={msg.job} evaluation={msg.evaluation} />}
      </div>
    </div>
  )
}

function SearchCard({ query }: { query: string }) {
  const { t } = useT()
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-elevated border border-surface-border">
      <span className="text-xs text-gray-500">{t('Filtered jobs by')}</span>
      <span className="text-xs font-mono text-brand-600">{query || '(everything)'}</span>
    </div>
  )
}

function ScanCard({ results, totalNew }: { results: { company: string; ats: string; found: number; inserted: number }[]; totalNew: number }) {
  const { t } = useT()
  const active = results.filter(r => r.found > 0)
  return (
    <div className="rounded-lg bg-surface-elevated border border-surface-border p-3 space-y-2">
      <div className="flex items-center gap-2">
        <Target className="w-3.5 h-3.5 text-indigo-600" />
        <span className="text-sm font-medium text-gray-800">{t('Scan complete')}</span>
        <span className="text-xs text-gray-500">· {t('{n} new jobs across {a}/{b} companies', { n: totalNew, a: active.length, b: results.length })}</span>
      </div>
      {active.length > 0 && (
        <div className="flex gap-1 flex-wrap">
          {active.slice(0, 20).map((r, i) => (
            <span key={i} className="px-2 py-0.5 rounded-full text-[10px] bg-indigo-100 text-indigo-800 border border-indigo-200">
              {r.company} +{r.inserted}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function ImportCard({ job, evaluation }: {
  job: { title: string; company: string; id: string }
  evaluation?: EvaluationData
}) {
  return (
    <div className="rounded-lg bg-surface-elevated border border-surface-border p-3 space-y-2">
      <div className="flex items-start gap-2">
        <Link2 className="w-3.5 h-3.5 text-brand-600 mt-0.5" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-gray-900">{job.title}</div>
          <div className="text-xs text-gray-500">{job.company}</div>
        </div>
        {evaluation && (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${GRADE_STYLES[evaluation.grade]}`}>
            <Award className="w-2.5 h-2.5 inline mr-0.5" />
            {evaluation.grade} · {evaluation.score}
          </span>
        )}
      </div>
      {evaluation && (
        <>
          <p className="text-xs text-gray-600">{evaluation.summary}</p>
          {evaluation.breakdown.skills.matched.length > 0 && (
            <div className="flex gap-1 flex-wrap">
              {evaluation.breakdown.skills.matched.slice(0, 6).map(s => (
                <span key={s} className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] border border-emerald-200">
                  {s}
                </span>
              ))}
              {evaluation.breakdown.skills.missing.slice(0, 4).map(s => (
                <span key={s} className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[10px] border border-red-200">
                  ~{s}
                </span>
              ))}
            </div>
          )}
        </>
      )}
      <div className="text-[10px] text-gray-500">
        <Sparkles className="w-2.5 h-2.5 inline mr-0.5" />
        Saved to your job list — scroll down to apply or skip
      </div>
    </div>
  )
}

// ── Helpers ────────────────────────────────────────────────────────

function resolveScanTokens(rest: string, portals: Portal[]): string[] {
  if (!rest || /^all\b/i.test(rest)) return []
  const phrase = rest.toLowerCase()
  const categoryAliases: Record<string, Portal['category']> = {
    ai: 'ai',
    'ai companies': 'ai',
    'ml': 'ai',
    devtools: 'devtools',
    'dev tools': 'devtools',
    'developer tools': 'devtools',
    fintech: 'fintech',
    finance: 'fintech',
    bigtech: 'bigtech',
    'big tech': 'bigtech',
  }
  for (const [alias, cat] of Object.entries(categoryAliases)) {
    if (phrase === alias || phrase.startsWith(alias + ' ') || phrase.endsWith(' ' + alias)) {
      return portals.filter(p => p.category === cat).map(p => p.key)
    }
  }
  const tokens = phrase.split(/[,\s]+/).filter(Boolean)
  const keys = new Set<string>()
  for (const t of tokens) {
    for (const p of portals) {
      if (
        p.company.toLowerCase().includes(t) ||
        p.key.toLowerCase().includes(t)
      ) {
        keys.add(p.key)
      }
    }
  }
  return Array.from(keys)
}
