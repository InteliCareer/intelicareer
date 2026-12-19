import { cn } from '@/lib/utils'

export type PipMood = 'happy' | 'cheer' | 'sleepy' | 'thinking'

const INK = '#2a2136'

// Pip: a round grape-colored sprout that grows as you do. Authored SVG so it
// scales crisply from a 28px nav mark to the onboarding hero.
export default function Pip({
  mood = 'happy',
  size = 96,
  bob = false,
  className,
  title = 'Pip',
}: {
  mood?: PipMood
  size?: number
  bob?: boolean
  className?: string
  title?: string
}) {
  const armsUp = mood === 'cheer'
  return (
    <svg
      viewBox="0 0 120 124"
      width={size}
      height={(size * 124) / 120}
      role="img"
      aria-label={title}
      className={cn('shrink-0 overflow-visible', bob && 'animate-bob', className)}
    >
      {/* ground shadow */}
      <ellipse cx="60" cy="117" rx="30" ry="4" fill={INK} opacity=".08" />

      {/* sprout */}
      <path d="M60 22 C60 15 61 10 63 5" stroke="#0f7d65" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M63 9 C70 0 81 1 84 5 C78 12 69 13 63 9 Z" fill="#2bc4a0" />
      <path d="M61 11 C55 3 45 4 42 8 C47 14 55 15 61 11 Z" fill="#4fd5b3" />

      {/* arms (behind the body) */}
      {armsUp ? (
        <>
          <path d="M24 66 Q11 52 15 40" stroke="#6a35f0" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M96 66 Q109 52 105 40" stroke="#6a35f0" strokeWidth="10" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <path d="M22 76 Q11 83 16 93" stroke="#6a35f0" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M98 76 Q109 83 104 93" stroke="#6a35f0" strokeWidth="10" strokeLinecap="round" fill="none" />
        </>
      )}

      {/* feet */}
      <ellipse cx="45" cy="110" rx="11" ry="6" fill="#4520a3" />
      <ellipse cx="75" cy="110" rx="11" ry="6" fill="#4520a3" />

      {/* body */}
      <path d="M60 20 C93 20 104 48 104 74 C104 100 86 110 60 110 C34 110 16 100 16 74 C16 48 27 20 60 20 Z" fill="#7c4dff" />
      <path d="M104 74 C104 100 86 110 60 110 C34 110 16 100 16 74 C26 96 94 96 104 74 Z" fill="#6a35f0" />
      <ellipse cx="60" cy="88" rx="25" ry="15" fill="#bba3ff" opacity=".55" />
      <ellipse cx="38" cy="40" rx="9" ry="5" fill="#fff" opacity=".28" transform="rotate(-28 38 40)" />

      {/* eyes */}
      {mood === 'sleepy' ? (
        <>
          <path d="M36 61 Q45 67 54 61" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M66 61 Q75 67 84 61" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      ) : mood === 'cheer' ? (
        <>
          <path d="M36 62 Q45 51 54 62" stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M66 62 Q75 51 84 62" stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <ellipse cx="45" cy="58" rx="10" ry="11" fill="#fff" />
          <ellipse cx="75" cy="58" rx="10" ry="11" fill="#fff" />
          <circle cx={mood === 'thinking' ? 48 : 47} cy={mood === 'thinking' ? 55 : 60} r="5.5" fill={INK} />
          <circle cx={mood === 'thinking' ? 78 : 77} cy={mood === 'thinking' ? 55 : 60} r="5.5" fill={INK} />
          <circle cx={mood === 'thinking' ? 50 : 49} cy={mood === 'thinking' ? 53 : 58} r="1.8" fill="#fff" />
          <circle cx={mood === 'thinking' ? 80 : 79} cy={mood === 'thinking' ? 53 : 58} r="1.8" fill="#fff" />
        </>
      )}

      {/* cheeks */}
      <ellipse cx="33" cy="73" rx="6.5" ry="4" fill="#ff8670" opacity=".6" />
      <ellipse cx="87" cy="73" rx="6.5" ry="4" fill="#ff8670" opacity=".6" />

      {/* mouth */}
      {mood === 'cheer' && (
        <>
          <path d="M49 72 Q60 90 71 72 Z" fill={INK} />
          <path d="M54 80 Q60 86 66 80 Q60 77 54 80 Z" fill="#ff8670" />
        </>
      )}
      {mood === 'happy' && <path d="M52 74 Q60 82 68 74" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />}
      {mood === 'sleepy' && <ellipse cx="60" cy="78" rx="3.5" ry="3" fill={INK} />}
      {mood === 'thinking' && <path d="M54 77 Q61 74 67 76" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />}

      {/* extras */}
      {mood === 'cheer' && (
        <g fill="#ffc53d">
          <path d="M14 22 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 z" />
          <path d="M104 16 l2 4.5 4.5 2 -4.5 2 -2 4.5 -2 -4.5 -4.5 -2 4.5 -2 z" />
          <path d="M108 54 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5 z" />
        </g>
      )}
      {mood === 'sleepy' && (
        <g fill="none" stroke="#9a76ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M90 24 h9 l-9 10 h9" />
          <path d="M104 8 h6 l-6 7 h6" />
        </g>
      )}
      {mood === 'thinking' && (
        <g fill="#d8c9ff">
          <circle cx="98" cy="30" r="3" />
          <circle cx="106" cy="20" r="4.5" />
        </g>
      )}
    </svg>
  )
}

export function PipSays({
  mood = 'happy',
  size = 84,
  children,
  className,
}: {
  mood?: PipMood
  size?: number
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-end gap-3', className)}>
      <Pip mood={mood} size={size} bob />
      <div className="relative mb-4 rounded-3xl rounded-bl-md border-2 border-surface-border bg-white px-4 py-3 text-[15px] font-semibold leading-snug text-gray-800 shadow-lift">
        {children}
      </div>
    </div>
  )
}
