import type { Config } from 'tailwindcss'

// "Sticker notebook" world: warm paper canvas, plum ink, grape as the action
// color, and three reward hues (coral streaks, sun XP, mint done).
const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Grape: primary actions, the current step, the mascot.
        brand: {
          50:  '#f4f0ff',
          100: '#ebe3ff',
          200: '#d8c9ff',
          300: '#bba3ff',
          400: '#9a76ff',
          500: '#7c4dff',
          600: '#6a35f0',
          700: '#5826cc',
          800: '#4520a3',
          900: '#331a78',
          950: '#1f0f4d',
        },
        // Warm neutrals tinted toward plum, so text and lines sit on paper.
        gray: {
          50:  '#faf7f3',
          100: '#f3eee7',
          200: '#e7dfd4',
          300: '#d3c8ba',
          400: '#a89c8f',
          500: '#7a6f66',
          600: '#5e5450',
          700: '#463d3d',
          800: '#332b30',
          900: '#2a2136',
          950: '#1a1422',
        },
        surface: {
          DEFAULT: '#fff8ee',
          card:    '#ffffff',
          elevated:'#fbf3e8',
          border:  '#eadfce',
          muted:   '#ddd0bd',
        },
        ink: '#2a2136',
        coral: { 50: '#fff1ee', 100: '#ffe0d9', 400: '#ff8670', 500: '#ff6b57', 600: '#e9503c', 700: '#c23b2a' },
        sun:   { 50: '#fff8e5', 100: '#ffefbf', 400: '#ffd060', 500: '#ffc53d', 600: '#f0a800', 700: '#b07a00' },
        mint:  { 50: '#e8faf5', 100: '#c9f2e6', 400: '#4fd5b3', 500: '#2bc4a0', 600: '#17a384', 700: '#0f7d65' },
      },
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-body)', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        // The pressable ledge: buttons and path steps sit on their own
        // darker edge and sink into it when pressed.
        ledge: '0 4px 0 0 var(--ledge, #4520a3)',
        'ledge-sm': '0 2px 0 0 var(--ledge, #4520a3)',
        lift: '0 1px 2px rgba(42,33,54,.06), 0 8px 24px -12px rgba(42,33,54,.18)',
      },
      keyframes: {
        bob: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-4px)' } },
        pop: { '0%': { transform: 'scale(.6)', opacity: '0' }, '60%': { transform: 'scale(1.08)', opacity: '1' }, '100%': { transform: 'scale(1)' } },
        rise: { '0%': { transform: 'translateY(12px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        pulseRing: { '0%': { boxShadow: '0 0 0 0 rgba(124,77,255,.45)' }, '100%': { boxShadow: '0 0 0 14px rgba(124,77,255,0)' } },
        flicker: { '0%,100%': { transform: 'scale(1) rotate(-2deg)' }, '50%': { transform: 'scale(1.06) rotate(2deg)' } },
      },
      animation: {
        bob: 'bob 3.2s ease-in-out infinite',
        pop: 'pop .45s cubic-bezier(.16,1,.3,1) both',
        rise: 'rise .5s cubic-bezier(.16,1,.3,1) both',
        'pulse-ring': 'pulseRing 1.6s cubic-bezier(.16,1,.3,1) infinite',
        flicker: 'flicker 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

export default config
