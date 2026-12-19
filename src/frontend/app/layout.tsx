import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Fredoka, Nunito } from 'next/font/google'
import Providers from '@/components/providers/Providers'

const display = Fredoka({ subsets: ['latin', 'latin-ext'], weight: ['500', '600', '700'], variable: '--font-display' })
const body = Nunito({ subsets: ['latin', 'latin-ext'], weight: ['400', '600', '700', '800'], variable: '--font-body' })

export const metadata: Metadata = {
  title: 'InteliCareer: your path to a job in tech',
  description: 'A daily path from learning to landing the job: roadmaps, streaks, and a tracker for every application and interview.',
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#fff8ee' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
