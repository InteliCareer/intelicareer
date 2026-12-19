'use client'

// UI language. English strings are the keys: t('Daily quests') looks the
// string up in the Portuguese dictionary and falls back to English, so a
// missing translation shows English rather than a key. {name} placeholders
// are filled from vars.

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useCallback, useEffect } from 'react'
import { PT, PT_PATTERNS } from './i18n/pt'

export type Locale = 'en' | 'pt-BR'
export const LOCALES: { code: Locale; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'pt-BR', label: 'Português (Brasil)', flag: '🇧🇷' },
]

interface LocaleState { locale: Locale; setLocale: (l: Locale) => void }

// Kept in localStorage so login and sign-up pages, which have no profile
// yet, open in the language last used on this device.
export const useLocaleStore = create<LocaleState>()(
  persist((set) => ({ locale: 'en', setLocale: (locale) => set({ locale }) }), {
    name: 'intelicareer-locale',
    // Read after the first render, so the server's English HTML and the
    // client's first render match.
    skipHydration: true,
  }),
)

export type Vars = Record<string, string | number>

function fill(s: string, vars?: Vars) {
  if (!vars) return s
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
}

export function translate(locale: Locale, s: string, vars?: Vars) {
  const out = locale === 'pt-BR' ? PT[s] ?? s : s
  return fill(out, vars)
}

// Sentences the server builds ("In 2 of your 3 applications"): matched by
// pattern, since they carry numbers and names.
export function translateDynamic(locale: Locale, s: string | null | undefined) {
  if (!s || locale === 'en') return s ?? ''
  if (PT[s]) return PT[s]
  for (const [re, out] of PT_PATTERNS) {
    if (re.test(s)) return typeof out === 'string' ? s.replace(re, out) : s.replace(re, out)
  }
  return s
}

export function useT() {
  const locale = useLocaleStore((s) => s.locale)
  const t = useCallback((s: string, vars?: Vars) => translate(locale, s, vars), [locale])
  const td = useCallback((s: string | null | undefined) => translateDynamic(locale, s), [locale])
  // n === 1 picks the first form: tn(n, '{n} day', '{n} days').
  const tn = useCallback((n: number, one: string, many: string, vars?: Vars) =>
    translate(locale, n === 1 ? one : many, { n, ...vars }), [locale])
  return { t, td, tn, locale }
}

// Dates and numbers in the user's language.
export function useFormat() {
  const locale = useLocaleStore((s) => s.locale)
  return {
    date: (d: string | Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
      new Date(d).toLocaleDateString(locale, opts),
    number: (n: number) => n.toLocaleString(locale),
  }
}

// Keeps <html lang> in step with the chosen language.
export function LocaleSync() {
  const locale = useLocaleStore((s) => s.locale)
  useEffect(() => { useLocaleStore.persist.rehydrate() }, [])
  useEffect(() => { document.documentElement.lang = locale }, [locale])
  return null
}

// Renders a translated string where <b>…</b> marks the bold part.
export function rich(s: string) {
  return s.split(/(<b>.*?<\/b>)/g).map((part, i) =>
    part.startsWith('<b>') ? <strong key={i}>{part.slice(3, -4)}</strong> : part,
  )
}
