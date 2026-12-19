// Daily goal progress: a ring because it is a single value against a target
// that resets daily, read at a glance in the top bar.
export default function GoalRing({ value, target, size = 36 }: { value: number; target: number; size?: number }) {
  const r = 15
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(1, target ? value / target : 0))
  const done = pct >= 1
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden>
      <circle cx="18" cy="18" r={r} fill="none" stroke="#eadfce" strokeWidth="5" />
      <circle
        cx="18" cy="18" r={r} fill="none"
        stroke={done ? '#2bc4a0' : '#ffc53d'}
        strokeWidth="5" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - pct)}
        transform="rotate(-90 18 18)"
        style={{ transition: 'stroke-dashoffset .6s cubic-bezier(.16,1,.3,1)' }}
      />
      {done && <path d="M12.5 18.5l3.6 3.4 7.4-7.6" fill="none" stroke="#17a384" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}
