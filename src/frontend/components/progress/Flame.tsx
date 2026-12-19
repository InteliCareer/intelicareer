import { cn } from '@/lib/utils'

// The streak flame. Lit = coral with a sun core; unlit = paper outline.
export default function Flame({ lit = true, size = 22, className }: { lit?: boolean; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 28" width={size} height={(size * 28) / 24} aria-hidden className={cn('shrink-0', className)}>
      <path
        d="M12 1.5c1 4.2 6.8 7.4 8.6 12.3 2.1 5.9-2.4 12.2-8.6 12.2S1.3 19.9 3.4 14.2c.9-2.5 2.8-3.9 3.8-6.3.4 2 1.3 3.2 2.6 3.8C9.7 8 10.4 4.4 12 1.5z"
        fill={lit ? '#ff6b57' : '#ece3d6'}
        stroke={lit ? '#e9503c' : '#d3c8ba'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M12 13.5c.6 2.4 4 3.9 4 7.1 0 2.6-1.9 4.1-4 4.1s-4-1.5-4-4.1c0-1.6 1-2.6 1.8-3.5.3 1 .9 1.6 1.6 1.8-.2-2 .1-3.8.6-5.4z"
        fill={lit ? '#ffc53d' : '#f6efe5'}
      />
    </svg>
  )
}
