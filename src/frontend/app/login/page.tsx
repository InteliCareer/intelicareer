'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth'
import { authApi } from '@/lib/api'
import Link from 'next/link'
import Pip from '@/components/mascot/Pip'
import { Mail, AlertTriangle } from 'lucide-react'
import { useT } from '@/lib/i18n'
import LanguageSwitch from '@/components/LanguageSwitch'

export default function LoginPage() {
  const { t } = useT()
  const router = useRouter()
  const { login } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [pendingVerification, setPendingVerification] = useState(false)
  const [pendingEmail, setPendingEmail] = useState('')
  const [resendSent, setResendSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setPendingVerification(false)
    try {
      const { data } = await authApi.login({ email, password })
      login(data.user, data.accessToken, data.refreshToken)
      router.push('/dashboard')
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string; pendingVerification?: boolean; email?: string } } }
      if (e.response?.data?.pendingVerification) {
        setPendingVerification(true)
        setPendingEmail(e.response.data.email || email)
      } else {
        setError(t(e.response?.data?.error || 'Login failed'))
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleResendVerification() {
    try {
      await authApi.resendVerification(pendingEmail)
      setResendSent(true)
    } catch {
      // Silently handle
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-surface px-4">
      <LanguageSwitch className="absolute right-4 top-4" />
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="mb-4 flex flex-col items-center gap-1">
            <Pip size={88} bob />
            <span className="font-display text-2xl font-semibold text-gray-900">InteliCareer</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t('Welcome back')}</h1>
          <p className="text-gray-500 mt-1 text-sm">{t('Pick up where you left off. Your streak is waiting.')}</p>
        </div>

        <div className="card p-8">
          {/* Pending verification banner */}
          {pendingVerification && (
            <div className="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-amber-800 font-medium">{t('Email not verified')}</p>
                  <p className="text-xs text-amber-600/80 mt-1">
                    {t('Check your inbox at {email} for the verification link.', { email: pendingEmail })}
                  </p>
                  {!resendSent ? (
                    <button
                      onClick={handleResendVerification}
                      className="text-xs text-amber-700 hover:text-amber-800 mt-2 underline"
                    >
                      {t('Resend verification email')}
                    </button>
                  ) : (
                    <p className="text-xs text-emerald-600 mt-2">{t('Verification email resent!')}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">{t('Email')}</label>
              <input
                className="input"
                type="email"
                placeholder={t('you@example.com')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div>
              <label className="label">{t('Password')}</label>
              <input
                className="input"
                type="password"
                placeholder={t('Enter your password')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? t('Signing in…') : t('Sign in')}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-surface-border text-center">
            <Link
              href="/forgot-password"
              className="text-sm text-gray-500 hover:text-brand-600 transition"
            >
              {t('Forgot your password?')}
            </Link>
          </div>
        </div>

        <p className="text-center text-gray-500 text-sm mt-6">
          {t('No account?')}{' '}
          <Link href="/register" className="text-brand-600 hover:text-brand-700">
            {t('Create one free')}
          </Link>
        </p>
      </div>
    </div>
  )
}
