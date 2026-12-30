# Design

The visual world for InteliCareer: a **sticker notebook** for a job search. Warm paper, plum ink, chunky pressable shapes, and one small companion, Pip. Product truth lives in PRODUCT.md.

## Principles

- **One next step is always the loudest thing on screen.** On Home it is the "Next up" card and the starred step on the path.
- **Rewards have their own colors** and nothing else uses them: coral = streak, sun = XP and in-progress, mint = done. Personalization reuses two of them with a matching meaning: coral (target icon) = focus, something your applications or the market ask for; mint (dashed, badge-check icon) = a skill you already know. Brand grape with a sparkle marks the "Picked for you" section.
- **Things you press look pressable.** Buttons, path steps and onboarding answers sit on a darker ledge and sink into it when pressed. Cards and panels never get a ledge.
- **Encourage, never shame.** Pip gets sleepy (not angry) when a streak is at risk.

## Color (tailwind.config.ts)

| Token | Use |
|---|---|
| `surface` `#fff8ee` | Page canvas (warm paper) |
| `surface-card` `#fff` / `surface-elevated` `#fbf3e8` | Panels / subtle fills |
| `surface-border` `#eadfce` | 2px borders everywhere |
| `gray-*` (warm, plum-tinted) | Text: 900 headings/body, 600–700 secondary, 500 meta. Do not use 400 or lighter for text |
| `brand-500` `#7c4dff` (grape) | Primary actions, current step, active nav, Pip |
| `coral-500` `#ff6b57` | Streak flame, Job Search roadmap |
| `sun-500` `#ffc53d` | XP, daily goal, in progress, Data & ML roadmap |
| `mint-500` `#2bc4a0` | Done, success, Backend roadmap |

On saturated fills only white headings at large sizes, or dark ink. Text selection is sun on ink, the focus ring is a 3px `brand-400` outline, and scrollbars are themed in globals.css.

## Type

- Display: **Fredoka** 500–700 (`font-display`), used for h1–h3, numbers that matter (streak, level, counts) and Pip's speech in onboarding.
- Body: **Nunito** 400–800 (`font-sans`). Labels and controls use 800 (`font-extrabold`) for the friendly, chunky feel.
- Both are self-hosted through `next/font` (app/layout.tsx). Use `tabular` on changing numbers.

## Shape and depth

- Radii: controls `rounded-2xl`, panels `rounded-3xl`, path steps are circles.
- Borders: 2px `surface-border`.
- Pressable ledge: `shadow-ledge` with a `--ledge` color per variant (`.btn-primary`, `.btn-secondary`, `.btn-mint`, `.btn-coral`); press = translate 3px down and drop the shadow.
- Floating layers (drawer, toast, speech bubbles) use the soft `shadow-lift`.

## Components

- **Pip** (`components/mascot/Pip.tsx`): authored SVG with moods `happy`, `cheer` (wins), `sleepy` (streak at risk), `thinking` (questions). `PipSays` pairs Pip with a speech bubble. Keep one Pip per view.
- **TopBar**: streak flame, daily-goal ring and level bar, sticky on every signed-in page.
- **PathView**: the winding Home path. Sections are soft-tinted banners; steps are 76px circles (64px when optional) in states done / current (pulsing, with a "Start" tag) / in progress / skipped / upcoming.
- **Roadmap tree** (`app/roadmaps/[slug]`): a spine, section boxes on it, topic pills branching left and right with dashed connectors. On mobile it becomes one column.
- **NodeDrawer**: the right-hand panel for a topic, with summary, the skill it adds, resources (in-app links for "/" URLs) and status actions.
- **Celebrate**: one toast for the biggest moment (level > goal > streak > XP).
- **Onboarding**: one question per screen, large answer cards that move on by themselves for single choices, a mint progress bar, and a "building your plan" beat before the summary.

## Landing page (`app/page.tsx`)

Persuade surface for signed-out visitors; signed-in visitors are sent to Home. The page **is the path**: one SVG behind the whole page threads every step circle, a faint dashed track shows the way and a 6px grape line draws over it as you scroll. Steps above the reading line (55% of the viewport) turn into mint checks, the step at it is current (grape, pulsing), and Pip sits on top of the current step except where the step's demo already has a Pip (one Pip per view). The final step is a sun trophy, "Your offer", with the closing call to action.

- First viewport: headline in Fredoka up to 68px with the primary "Start my plan" (→ /register) and "I already have an account"; on the right, a cheering Pip above the glowing Start step with three tilted stickers from the app's own top bar (streak, +XP, You know this).
- Each step row: text on one side, a working demo panel (white, `rounded-3xl`, `shadow-lift`) on the other, alternating; below md the circles move to a 56px left column and text and demo stack.
- Demos (`components/landing/Demos.tsx`) are interactive and use sample content; anything that looks like personal data carries an "Example" tag. No testimonials or statistics.
- Copy goes through `t()` like the app, with an EN/PT switch in the header and footer.

## Motion

Exponential ease-out (`cubic-bezier(.16,1,.3,1)`). Signature moment: the celebration pop. Ambient motion stays limited to Pip's bob, the current step's pulse and a lit flame's flicker; on the landing page, the path drawing itself on scroll. `prefers-reduced-motion` disables all of it.

## Layout

Signed-in shell: 240px sidebar at md and up, and a bottom tab bar (Home, Roadmaps, Apps, Jobs, More) below md. Content is max-w-6xl with `px-4 sm:px-8`. On Home, the right column (streak, quests, pipeline) shows from lg.

## Do not

- Copy Duolingo, Flo or roadmap.sh names, characters, art or exact layouts.
- Use emoji as icons (use lucide or authored SVG).
- Add eyebrow labels above headings, or give cards a ledge.
