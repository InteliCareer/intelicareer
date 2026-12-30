# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Juniors and career switchers looking for their first (or first new) role in tech: software, data and ML. They are often anxious, unsure what to learn next, and lose momentum during a long search. Their job: know what to learn, put together materials, apply, get through interviews, and land an offer, without burning out.

## Product Purpose

InteliCareer turns the job search into a guided daily habit. A short personalized onboarding builds a plan (goal, target role, experience, work mode, daily goal). The plan becomes a path of small steps through learning roadmaps (Frontend, Backend, Data & ML) and a Job Search roadmap that covers materials, applying, every interview stage, and the offer. Streaks, XP, levels and daily quests reward steady progress. Success: users come back daily, finish roadmap topics, move applications forward, and get offers.

## Positioning

Learning and job hunting live in one loop. Finishing a roadmap topic adds the skill to your profile, which updates your market skill gap. Logging and advancing real applications earns the same XP and streak as studying. A learning app has no pipeline, and a job tracker has no curriculum or habit loop.

## Operating Context

- Daily short sessions: open the app, keep the streak, do one topic or move one application.
- Existing features that stay: application tracker (kanban by stage, notes, contacts), Auto Apply (job scanning of portals and boards, A–F fit grading, saved jobs, chat), Market (top skills, salaries, recent jobs), Skill Gap (your skills vs. market demand for a role), Insights, Resume upload.
- Stack: Next.js 14 app router + Tailwind + React Query (src/frontend); Express + Prisma + PostgreSQL (src/backend). Roadmap content lives in code (src/backend/src/data/roadmaps.ts); per-user progress, XP events and streaks live in the database.

## Capabilities and Constraints

- Roadmaps are personalized per user, keeping the roadmap.sh-style structure: stack choices (language, framework, database, cloud) are picked from the user's applications, resume and market demand, and the user can switch them; topics whose skill the user already has (resume, profile, another roadmap) are marked known and skipped by the path; topics applications or the market ask for are in focus; optional topics nothing asks for leave the path; skills applications ask for that a roadmap lacks get a "Picked for you" section. On Job Search, interview and offer topics come forward when an application reaches that stage.
- Twelve roadmaps: Job Search, Frontend, Backend, Data & ML, QA & Test Automation, DevOps & Cloud, Cybersecurity, Blockchain & Web3, Mobile, Data Analyst, UX/UI Design, AI Engineering. Every career roadmap has a "What the job is like" guide (the role, a junior's day, who you work with, job titles to search, good-fit signs, a first project) in English and Portuguese, with no salaries or statistics.
- Users follow several roadmaps at once. Two or more become a crossover plan: shared subjects taught once (finishing counts on every roadmap, XP once), the remaining sections interleaved by stage, a bridge project per pair of paths after the core stage, and skills from applications that no path covers. Suggested combinations are ranked by the user's applications and current paths.
- Skills are detected from text with one shared dictionary (src/backend/src/services/skills.ts) for resumes (PDF/DOCX), job postings and pasted application descriptions.
- XP is awarded once per action (unique reason + reference), so it cannot be farmed by toggling.
- Streaks count calendar days in the user's own time zone.
- Roadmap and topic slugs are permanent once shipped (progress is keyed on them).
- UI language: English and Portuguese (Brazil), chosen in Profile → Settings and stored on the profile. Portuguese copy is gender-neutral (job titles as "Desenvolvedor(a)"). Roadmap lesson summaries stay in English.

## Brand Commitments

- Name: InteliCareer.
- An original mascot: cute and encouraging, never guilt-tripping. It celebrates wins and gets sleepy, not angry, when a streak is at risk.
- References the user named for feel (not to copy): Flo (gentle one-question-per-screen onboarding that builds a personal plan), Duolingo (path, streaks, XP), roadmap.sh (topic roadmaps). No names, characters, art or branding from these products.

## Evidence on Hand

- Demo account from the seed: demo@intelicareer.com.
- No testimonials, user counts or outcome statistics exist. Do not invent them.

## Product Principles

1. One small next step, always visible. Never show a wall of work.
2. Reward real progress: learning and job-search actions count equally.
3. Encourage, don't shame. Missing a day is normal.
4. The plan is personal: role, goal and pace shape what you see.
5. Keep the serious tools (tracker, market data) a click away and fast.

## Accessibility & Inclusion

Anxious, often first-time job seekers: plain, warm language; readable contrast on the bright theme; full keyboard support; motion that respects reduced-motion preferences.
