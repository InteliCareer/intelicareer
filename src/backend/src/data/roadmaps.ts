// Roadmap content. Only per-user progress is stored in the database, keyed by
// roadmap slug + node slug, so a slug must never change once shipped: rename
// the title instead. A resource url starting with "/" is a page inside the app.

export type SkillCategory =
  | 'LANGUAGE' | 'FRAMEWORK' | 'DATABASE' | 'CLOUD' | 'DEVOPS'
  | 'TOOL' | 'SOFT_SKILL' | 'METHODOLOGY' | 'OTHER'

export interface RoadmapResource { label: string; url: string }

export interface RoadmapNode {
  slug: string
  title: string
  summary: string
  resources: RoadmapResource[]
  xp?: number
  optional?: boolean
  // Completing the node adds this skill to the user's profile (Skill Gap).
  skill?: { name: string; category: SkillCategory }
  // A stack choice ("Pick a language"). The node itself is the default
  // option; each option is a topic of its own with a permanent slug, so
  // progress is kept per stack. The personalized roadmap picks one.
  options?: StackOption[]
  // Options pair with the option picked on another choice node in the same
  // roadmap (the web framework follows the language).
  follows?: string
  // Only shown while another choice node has this option picked
  // (Next.js only makes sense on the React path).
  onlyWith?: { node: string; option: string }
  // Same subject on another roadmap without a skill to match on (HTTP,
  // authentication...). Crossover plans teach shared subjects once.
  shared?: string
}

export interface StackOption {
  slug: string
  title: string
  summary: string
  resources: RoadmapResource[]
  skill: { name: string; category: SkillCategory }
  // With `follows`: the option on the followed node this one belongs to.
  pairsWith?: string
}

export interface RoadmapSection {
  slug: string
  title: string
  blurb: string
  nodes: RoadmapNode[]
}

export interface Roadmap {
  slug: string
  title: string
  tagline: string
  color: 'violet' | 'coral' | 'teal' | 'sun' | 'sky' | 'rose' | 'indigo' | 'lime'
  // Target roles that should suggest this roadmap during onboarding.
  roles: string[]
  sections: RoadmapSection[]
}

import { MORE_ROADMAPS } from './roadmaps-more'

const MDN = 'https://developer.mozilla.org/en-US/docs'

export const ROADMAPS: Roadmap[] = [
  {
    slug: 'job-search',
    title: 'Job Search',
    tagline: 'From a clear target to a signed offer, one step at a time.',
    color: 'coral',
    roles: [],
    sections: [
      {
        slug: 'target',
        title: 'Know your target',
        blurb: 'Pick the role you are aiming for and see the distance to it.',
        nodes: [
          {
            slug: 'define-role',
            title: 'Define your target role',
            summary: 'Write down the title, seniority, location and work mode you want. Every later step gets easier once this is one sentence.',
            resources: [{ label: 'Set it in your profile', url: '/profile?tab=settings' }],
          },
          {
            slug: 'skill-check',
            title: 'Check your skill gap',
            summary: 'Compare the skills you have with what postings for your role ask for, and pick the two gaps worth closing first.',
            resources: [{ label: 'Open Skill Gap', url: '/profile?tab=skills' }],
          },
          {
            slug: 'market-scan',
            title: 'Scan the market',
            summary: 'Look at who is hiring, salary ranges and which skills keep showing up. It tells you where to aim and what to ask for.',
            resources: [{ label: 'Open Market', url: '/market' }],
          },
        ],
      },
      {
        slug: 'materials',
        title: 'Your materials',
        blurb: 'A resume, a profile and a story that all say the same thing.',
        nodes: [
          {
            slug: 'resume',
            title: 'Polish your resume',
            summary: 'One page, impact first: what you did, how, and the result in numbers. Tailor the top third to your target role.',
            resources: [
              { label: 'Upload it here', url: '/profile?tab=resume' },
              { label: 'Tech Interview Handbook: resume', url: 'https://www.techinterviewhandbook.org/resume/' },
            ],
            xp: 15,
          },
          {
            slug: 'linkedin',
            title: 'Refresh your LinkedIn',
            summary: 'Headline with your target role, a short about section, and experience that matches the resume.',
            resources: [{ label: 'LinkedIn profile help', url: 'https://www.linkedin.com/help/linkedin' }],
          },
          {
            slug: 'portfolio',
            title: 'Show your work',
            summary: 'Two or three projects with a README that explains the problem, your decisions and how to run it.',
            resources: [{ label: 'GitHub profile README', url: 'https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme' }],
            optional: true,
          },
          {
            slug: 'pitch',
            title: 'Your 60-second pitch',
            summary: 'Who you are, what you are great at, and what you are looking for next. You will say it in every first call.',
            resources: [],
            skill: { name: 'Communication', category: 'SOFT_SKILL' },
          },
        ],
      },
      {
        slug: 'find',
        title: 'Find and apply',
        blurb: 'Fewer, better applications beat a hundred clicks.',
        nodes: [
          {
            slug: 'sources',
            title: 'Pick your sources',
            summary: 'Company career pages and a couple of good boards. Let InteliCareer scan and grade them for you.',
            resources: [{ label: 'Open Auto Apply', url: '/auto-apply' }],
          },
          {
            slug: 'referrals',
            title: 'Ask for referrals',
            summary: 'A referral is the strongest signal you can send. Message people you know at target companies with a specific ask.',
            resources: [],
          },
          {
            slug: 'tailor',
            title: 'Tailor each application',
            summary: 'Mirror the posting\'s language in your resume summary and pick the two projects that fit it best.',
            resources: [],
          },
          {
            slug: 'track',
            title: 'Track your pipeline',
            summary: 'Log every application and move it as it advances. Each stage you reach earns XP.',
            resources: [{ label: 'Open Tracker', url: '/tracker' }],
            xp: 15,
          },
        ],
      },
      {
        slug: 'interviews',
        title: 'The interview process',
        blurb: 'Every stage has its own rules. Learn them once.',
        nodes: [
          {
            slug: 'recruiter-screen',
            title: 'Recruiter screen',
            summary: 'A 20-30 minute fit check: your pitch, why this company, salary expectations and timeline. Have a range ready.',
            resources: [{ label: 'Tech Interview Handbook', url: 'https://www.techinterviewhandbook.org/' }],
          },
          {
            slug: 'technical',
            title: 'Technical interview',
            summary: 'Live coding or a take-home. Think out loud, clarify the problem first, test your solution before you say done.',
            resources: [{ label: 'Coding interview prep', url: 'https://www.techinterviewhandbook.org/coding-interview-prep/' }],
            skill: { name: 'Problem Solving', category: 'SOFT_SKILL' },
            xp: 20,
          },
          {
            slug: 'system-design-interview',
            title: 'System design round',
            summary: 'Requirements, rough numbers, a high-level design, then go deep on one part. Talk about trade-offs.',
            resources: [{ label: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' }],
            optional: true,
            xp: 20,
          },
          {
            slug: 'behavioral',
            title: 'Behavioral round',
            summary: 'Prepare five stories in STAR form (situation, task, action, result) that cover conflict, failure, ownership and impact.',
            resources: [{ label: 'Behavioral interviews', url: 'https://www.techinterviewhandbook.org/behavioral-interview/' }],
            xp: 15,
          },
          {
            slug: 'your-questions',
            title: 'Questions to ask them',
            summary: 'Ask about the team, how success is measured in six months, and what the hardest part of the role is.',
            resources: [],
          },
          {
            slug: 'follow-up',
            title: 'Follow up',
            summary: 'A short thank-you within a day, and a polite check-in if a promised date passes.',
            resources: [],
          },
        ],
      },
      {
        slug: 'offer',
        title: 'Offer and negotiation',
        blurb: 'The last step is where the money is.',
        nodes: [
          {
            slug: 'evaluate',
            title: 'Evaluate the offer',
            summary: 'Base, bonus, equity, benefits, growth and the team. Compare total compensation, not just salary.',
            resources: [{ label: 'Compare salaries in Market', url: '/market' }],
          },
          {
            slug: 'negotiate',
            title: 'Negotiate',
            summary: 'Be enthusiastic, never name a number first if you can avoid it, and ask in writing. Most offers have room.',
            resources: [{ label: 'Salary negotiation guide', url: 'https://www.kalzumeus.com/2012/01/23/salary-negotiation/' }],
            xp: 25,
          },
          {
            slug: 'decide',
            title: 'Accept or decline well',
            summary: 'Get the final offer in writing before you accept, and close other processes kindly. People remember.',
            resources: [],
            xp: 25,
          },
        ],
      },
    ],
  },

  {
    slug: 'frontend',
    title: 'Frontend',
    tagline: 'Build interfaces people enjoy using.',
    color: 'violet',
    roles: ['frontend', 'front-end', 'web', 'react', 'full stack', 'fullstack'],
    sections: [
      {
        slug: 'web-basics',
        title: 'How the web works',
        blurb: 'What happens between typing a URL and seeing a page.',
        nodes: [
          {
            slug: 'internet',
            title: 'The internet and DNS',
            summary: 'Clients, servers, IP addresses and how a domain name becomes one.',
            resources: [
              { label: 'MDN: How the web works', url: `${MDN}/Learn/Getting_started_with_the_web/How_the_Web_works` },
              { label: 'MDN: DNS', url: `${MDN}/Glossary/DNS` },
            ],
          },
          {
            slug: 'http',
            shared: 'http',
            title: 'HTTP',
            summary: 'Requests, responses, methods, status codes and headers.',
            resources: [{ label: 'MDN: HTTP overview', url: `${MDN}/Web/HTTP/Overview` }],
          },
          {
            slug: 'browsers',
            title: 'How browsers render',
            summary: 'Parsing, the DOM and CSSOM, layout and paint.',
            resources: [{ label: 'MDN: How browsers work', url: `${MDN}/Web/Performance/How_browsers_work` }],
          },
        ],
      },
      {
        slug: 'html-css',
        title: 'HTML and CSS',
        blurb: 'Structure and style.',
        nodes: [
          {
            slug: 'html',
            title: 'Semantic HTML',
            summary: 'Use the element that means what you mean: headings, lists, buttons, forms, landmarks.',
            resources: [{ label: 'MDN: Learn HTML', url: `${MDN}/Learn/HTML` }],
          },
          {
            slug: 'css',
            title: 'CSS fundamentals',
            summary: 'Selectors, the cascade, specificity and the box model.',
            resources: [{ label: 'MDN: Learn CSS', url: `${MDN}/Learn/CSS` }],
          },
          {
            slug: 'layout',
            title: 'Flexbox and Grid',
            summary: 'The two layout systems that cover almost every page.',
            resources: [
              { label: 'MDN: Flexbox', url: `${MDN}/Learn/CSS/CSS_layout/Flexbox` },
              { label: 'MDN: Grid', url: `${MDN}/Learn/CSS/CSS_layout/Grids` },
            ],
          },
          {
            slug: 'responsive',
            title: 'Responsive design',
            summary: 'Fluid layouts and media queries so pages work on any screen.',
            resources: [{ label: 'MDN: Responsive design', url: `${MDN}/Learn/CSS/CSS_layout/Responsive_Design` }],
          },
          {
            slug: 'a11y',
            shared: 'a11y',
            title: 'Accessibility',
            summary: 'Keyboard support, contrast, labels and ARIA only when HTML is not enough.',
            resources: [{ label: 'MDN: Accessibility', url: `${MDN}/Learn/Accessibility` }],
          },
        ],
      },
      {
        slug: 'javascript',
        title: 'JavaScript',
        blurb: 'The language of the browser.',
        nodes: [
          {
            slug: 'js-basics',
            title: 'Language basics',
            summary: 'Values, functions, scope, objects, arrays and modules.',
            resources: [{ label: 'javascript.info', url: 'https://javascript.info/' }],
            skill: { name: 'JavaScript', category: 'LANGUAGE' },
            xp: 20,
          },
          {
            slug: 'dom',
            title: 'The DOM and events',
            summary: 'Find elements, change them and respond to what the user does.',
            resources: [{ label: 'MDN: Intro to the DOM', url: `${MDN}/Web/API/Document_Object_Model/Introduction` }],
          },
          {
            slug: 'async',
            title: 'Async and fetch',
            summary: 'Promises, async/await and calling APIs.',
            resources: [{ label: 'MDN: Asynchronous JavaScript', url: `${MDN}/Learn/JavaScript/Asynchronous` }],
          },
        ],
      },
      {
        slug: 'tooling',
        title: 'Tooling',
        blurb: 'The everyday kit.',
        nodes: [
          {
            slug: 'git',
            title: 'Git and GitHub',
            summary: 'Commits, branches, pull requests and resolving conflicts.',
            resources: [{ label: 'Pro Git book', url: 'https://git-scm.com/book/en/v2' }],
            skill: { name: 'Git', category: 'TOOL' },
          },
          {
            slug: 'npm',
            title: 'Package managers',
            summary: 'Installing, versioning and running scripts with npm.',
            resources: [{ label: 'About npm', url: 'https://docs.npmjs.com/about-npm' }],
          },
          {
            slug: 'bundlers',
            title: 'Build tools',
            summary: 'What a bundler and a dev server do. Vite is the easy start.',
            resources: [{ label: 'Vite guide', url: 'https://vite.dev/guide/' }],
            optional: true,
          },
        ],
      },
      {
        slug: 'framework',
        title: 'Frameworks',
        blurb: 'Components, state and types.',
        nodes: [
          {
            slug: 'react',
            title: 'React',
            summary: 'Components, props, state, effects and thinking in React.',
            resources: [{ label: 'react.dev: Learn', url: 'https://react.dev/learn' }],
            skill: { name: 'React', category: 'FRAMEWORK' },
            xp: 25,
            options: [
              {
                slug: 'vue',
                title: 'Vue',
                summary: 'Single-file components, reactivity, the Composition API and Vue Router.',
                resources: [{ label: 'Vue guide', url: 'https://vuejs.org/guide/introduction.html' }],
                skill: { name: 'Vue.js', category: 'FRAMEWORK' },
              },
              {
                slug: 'angular',
                title: 'Angular',
                summary: 'Components, services, dependency injection, signals and RxJS basics.',
                resources: [{ label: 'Angular tutorials', url: 'https://angular.dev/tutorials' }],
                skill: { name: 'Angular', category: 'FRAMEWORK' },
              },
              {
                slug: 'svelte',
                title: 'Svelte',
                summary: 'Compiled components, runes for state and SvelteKit for apps.',
                resources: [{ label: 'Svelte tutorial', url: 'https://svelte.dev/tutorial' }],
                skill: { name: 'Svelte', category: 'FRAMEWORK' },
              },
            ],
          },
          {
            slug: 'typescript',
            title: 'TypeScript',
            summary: 'Types for your JavaScript: interfaces, generics and narrowing.',
            resources: [{ label: 'TypeScript handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html' }],
            skill: { name: 'TypeScript', category: 'LANGUAGE' },
            xp: 20,
          },
          {
            slug: 'nextjs',
            title: 'Next.js',
            summary: 'Routing, server rendering and data fetching on top of React.',
            resources: [{ label: 'Next.js docs', url: 'https://nextjs.org/docs' }],
            skill: { name: 'Next.js', category: 'FRAMEWORK' },
            onlyWith: { node: 'react', option: 'react' },
          },
          {
            slug: 'tailwind',
            title: 'Styling at scale',
            summary: 'Utility CSS with Tailwind, or CSS modules. Pick one and be consistent.',
            resources: [{ label: 'Tailwind docs', url: 'https://tailwindcss.com/docs' }],
            optional: true,
          },
        ],
      },
      {
        slug: 'quality',
        title: 'Quality and shipping',
        blurb: 'Make it fast, tested and live.',
        nodes: [
          {
            slug: 'testing',
            title: 'Testing',
            summary: 'Unit tests for logic, component tests for UI, a few end-to-end tests for key flows.',
            resources: [{ label: 'Testing Library', url: 'https://testing-library.com/docs/' }],
            skill: { name: 'TDD', category: 'METHODOLOGY' },
          },
          {
            slug: 'performance',
            title: 'Web performance',
            summary: 'Core Web Vitals, image sizes, code splitting and caching.',
            resources: [{ label: 'web.dev: Performance', url: 'https://web.dev/learn/performance' }],
          },
          {
            slug: 'deploy',
            title: 'Deploy a project',
            summary: 'Put something real online and add it to your portfolio.',
            resources: [{ label: 'Vercel docs', url: 'https://vercel.com/docs' }],
            skill: { name: 'Vercel', category: 'CLOUD' },
            xp: 25,
          },
        ],
      },
    ],
  },

  {
    slug: 'backend',
    title: 'Backend',
    tagline: 'APIs, data and the systems behind them.',
    color: 'teal',
    roles: ['backend', 'back-end', 'api', 'server', 'full stack', 'fullstack', 'software engineer', 'software developer'],
    sections: [
      {
        slug: 'foundations',
        title: 'Foundations',
        blurb: 'A language, a terminal and the protocol everything speaks.',
        nodes: [
          {
            slug: 'language',
            title: 'Node.js',
            summary: 'Learn one server language well. Node.js lets you reuse the JavaScript you already know.',
            resources: [{ label: 'Node.js: Learn', url: 'https://nodejs.org/en/learn' }],
            skill: { name: 'Node.js', category: 'FRAMEWORK' },
            xp: 20,
            options: [
              {
                slug: 'language-python',
                title: 'Python',
                summary: 'Readable syntax, a huge ecosystem and the same language data teams use.',
                resources: [{ label: 'The Python tutorial', url: 'https://docs.python.org/3/tutorial/' }],
                skill: { name: 'Python', category: 'LANGUAGE' },
              },
              {
                slug: 'language-java',
                title: 'Java',
                summary: 'Typed, fast and everywhere in banks, enterprise and Android.',
                resources: [{ label: 'dev.java: Learn', url: 'https://dev.java/learn/' }],
                skill: { name: 'Java', category: 'LANGUAGE' },
              },
              {
                slug: 'language-go',
                title: 'Go',
                summary: 'Small language, great concurrency, built for network services.',
                resources: [{ label: 'A Tour of Go', url: 'https://go.dev/tour/' }],
                skill: { name: 'Go', category: 'LANGUAGE' },
              },
              {
                slug: 'language-csharp',
                title: 'C#',
                summary: 'Modern typed language on .NET, strong in enterprise and games.',
                resources: [{ label: 'Learn C#', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/' }],
                skill: { name: 'C#', category: 'LANGUAGE' },
              },
            ],
          },
          {
            slug: 'terminal',
            title: 'Linux and the terminal',
            summary: 'Files, processes, permissions, pipes and SSH.',
            resources: [{ label: 'Linux Journey', url: 'https://linuxjourney.com/' }],
            skill: { name: 'Linux', category: 'TOOL' },
          },
          {
            slug: 'git',
            title: 'Git',
            summary: 'Version control and collaborating through pull requests.',
            resources: [{ label: 'Pro Git book', url: 'https://git-scm.com/book/en/v2' }],
            skill: { name: 'Git', category: 'TOOL' },
          },
          {
            slug: 'http',
            shared: 'http',
            title: 'HTTP in depth',
            summary: 'Methods, status codes, headers, cookies, CORS and caching.',
            resources: [{ label: 'MDN: HTTP', url: `${MDN}/Web/HTTP` }],
          },
        ],
      },
      {
        slug: 'apis',
        title: 'Building APIs',
        blurb: 'Design endpoints people like to call.',
        nodes: [
          {
            slug: 'rest',
            title: 'REST design',
            summary: 'Resources, verbs, status codes, pagination and versioning.',
            resources: [{ label: 'MDN: HTTP methods', url: `${MDN}/Web/HTTP/Methods` }],
            skill: { name: 'REST APIs', category: 'TOOL' },
          },
          {
            slug: 'express',
            title: 'Express',
            summary: 'Routing, middleware and error handling with Express.',
            resources: [{ label: 'Express guide', url: 'https://expressjs.com/en/guide/routing.html' }],
            skill: { name: 'Express.js', category: 'FRAMEWORK' },
            follows: 'language',
            options: [
              {
                slug: 'nestjs',
                title: 'NestJS',
                summary: 'Structured Node.js servers with modules, decorators and dependency injection.',
                resources: [{ label: 'NestJS docs', url: 'https://docs.nestjs.com/' }],
                skill: { name: 'NestJS', category: 'FRAMEWORK' },
                pairsWith: 'language',
              },
              {
                slug: 'fastapi',
                title: 'FastAPI',
                summary: 'Typed Python APIs with automatic docs and validation.',
                resources: [{ label: 'FastAPI tutorial', url: 'https://fastapi.tiangolo.com/tutorial/' }],
                skill: { name: 'FastAPI', category: 'FRAMEWORK' },
                pairsWith: 'language-python',
              },
              {
                slug: 'django',
                title: 'Django',
                summary: 'Batteries included: ORM, admin, auth and templates.',
                resources: [{ label: 'Django tutorial', url: 'https://docs.djangoproject.com/en/stable/intro/tutorial01/' }],
                skill: { name: 'Django', category: 'FRAMEWORK' },
                pairsWith: 'language-python',
              },
              {
                slug: 'spring-boot',
                title: 'Spring Boot',
                summary: 'Production Java services: controllers, dependency injection and Spring Data.',
                resources: [{ label: 'Spring Boot guide', url: 'https://spring.io/guides/gs/spring-boot' }],
                skill: { name: 'Spring Boot', category: 'FRAMEWORK' },
                pairsWith: 'language-java',
              },
              {
                slug: 'gin',
                title: 'Gin',
                summary: 'A fast HTTP framework for Go, or the standard net/http package.',
                resources: [{ label: 'Gin docs', url: 'https://gin-gonic.com/docs/' }],
                skill: { name: 'Gin', category: 'FRAMEWORK' },
                pairsWith: 'language-go',
              },
              {
                slug: 'aspnet',
                title: 'ASP.NET Core',
                summary: 'Minimal APIs and controllers on .NET.',
                resources: [{ label: 'ASP.NET Core docs', url: 'https://learn.microsoft.com/en-us/aspnet/core/' }],
                skill: { name: 'ASP.NET Core', category: 'FRAMEWORK' },
                pairsWith: 'language-csharp',
              },
            ],
          },
          {
            slug: 'validation',
            title: 'Validation and errors',
            summary: 'Validate every input at the edge and return errors clients can act on.',
            resources: [{ label: 'Zod docs', url: 'https://zod.dev/' }],
          },
          {
            slug: 'graphql',
            title: 'GraphQL',
            summary: 'A typed query language as an alternative to REST.',
            resources: [{ label: 'graphql.org: Learn', url: 'https://graphql.org/learn/' }],
            skill: { name: 'GraphQL', category: 'TOOL' },
            optional: true,
          },
        ],
      },
      {
        slug: 'databases',
        title: 'Databases',
        blurb: 'Where the data lives.',
        nodes: [
          {
            slug: 'sql',
            title: 'SQL and PostgreSQL',
            summary: 'Tables, joins, aggregates and transactions.',
            resources: [{ label: 'PostgreSQL tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html' }],
            skill: { name: 'PostgreSQL', category: 'DATABASE' },
            xp: 25,
            options: [
              {
                slug: 'sql-mysql',
                title: 'SQL and MySQL',
                summary: 'Tables, joins, aggregates and transactions on MySQL.',
                resources: [{ label: 'MySQL tutorial', url: 'https://dev.mysql.com/doc/refman/8.4/en/tutorial.html' }],
                skill: { name: 'MySQL', category: 'DATABASE' },
              },
            ],
          },
          {
            slug: 'modeling',
            title: 'Modeling and indexes',
            summary: 'Normalize first, index for your queries, and read a query plan.',
            resources: [{ label: 'Use The Index, Luke', url: 'https://use-the-index-luke.com/' }],
          },
          {
            slug: 'orm',
            title: 'ORMs and migrations',
            summary: 'Change your schema safely with versioned migrations.',
            resources: [{ label: 'Prisma docs', url: 'https://www.prisma.io/docs' }],
          },
          {
            slug: 'nosql',
            title: 'MongoDB',
            summary: 'When a document store like MongoDB fits better than tables.',
            resources: [{ label: 'MongoDB manual', url: 'https://www.mongodb.com/docs/manual/' }],
            skill: { name: 'MongoDB', category: 'DATABASE' },
            optional: true,
            options: [
              {
                slug: 'nosql-dynamodb',
                title: 'DynamoDB',
                summary: 'Key-value design on AWS: partition keys, indexes and access patterns.',
                resources: [{ label: 'DynamoDB guide', url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GettingStartedDynamoDB.html' }],
                skill: { name: 'DynamoDB', category: 'DATABASE' },
              },
            ],
          },
        ],
      },
      {
        slug: 'security',
        title: 'Auth and security',
        blurb: 'Keep users and data safe.',
        nodes: [
          {
            slug: 'auth',
            shared: 'auth',
            title: 'Authentication',
            summary: 'Sessions versus tokens, password hashing and refresh flows.',
            resources: [{ label: 'Introduction to JWT', url: 'https://jwt.io/introduction' }],
          },
          {
            slug: 'owasp',
            shared: 'owasp',
            title: 'OWASP Top 10',
            summary: 'The most common ways web apps get broken, and how to avoid each.',
            resources: [{ label: 'OWASP Top Ten', url: 'https://owasp.org/www-project-top-ten/' }],
          },
        ],
      },
      {
        slug: 'scale',
        title: 'Performance and scale',
        blurb: 'Make it fast, then make it hold.',
        nodes: [
          {
            slug: 'caching',
            title: 'Caching with Redis',
            summary: 'Cache-aside, expiry and invalidation.',
            resources: [{ label: 'Redis docs', url: 'https://redis.io/docs/latest/' }],
            skill: { name: 'Redis', category: 'DATABASE' },
          },
          {
            slug: 'testing',
            title: 'Testing',
            summary: 'Unit and integration tests around your API and database.',
            resources: [{ label: 'Node.js test runner', url: 'https://nodejs.org/api/test.html' }],
            skill: { name: 'TDD', category: 'METHODOLOGY' },
          },
          {
            slug: 'system-design',
            title: 'System design',
            summary: 'Load balancers, queues, replication and the trade-offs between them.',
            resources: [{ label: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' }],
            skill: { name: 'System Design', category: 'SOFT_SKILL' },
            xp: 25,
          },
        ],
      },
      {
        slug: 'devops',
        title: 'Ship it',
        blurb: 'From your laptop to production.',
        nodes: [
          {
            slug: 'docker',
            title: 'Docker',
            summary: 'Images, containers and compose for local stacks.',
            resources: [{ label: 'Docker: Get started', url: 'https://docs.docker.com/get-started/' }],
            skill: { name: 'Docker', category: 'DEVOPS' },
            xp: 20,
          },
          {
            slug: 'ci',
            title: 'CI/CD',
            summary: 'Run tests and deploy on every push.',
            resources: [{ label: 'GitHub Actions docs', url: 'https://docs.github.com/en/actions' }],
            skill: { name: 'GitHub Actions', category: 'DEVOPS' },
          },
          {
            slug: 'cloud',
            title: 'AWS',
            summary: 'Compute, storage, managed databases and IAM on AWS.',
            resources: [{ label: 'AWS: Getting started', url: 'https://aws.amazon.com/getting-started/' }],
            skill: { name: 'AWS', category: 'CLOUD' },
            options: [
              {
                slug: 'cloud-gcp',
                title: 'Google Cloud',
                summary: 'Compute, storage, managed databases and IAM on Google Cloud.',
                resources: [{ label: 'Google Cloud: Get started', url: 'https://cloud.google.com/docs/get-started' }],
                skill: { name: 'Google Cloud', category: 'CLOUD' },
              },
              {
                slug: 'cloud-azure',
                title: 'Azure',
                summary: 'Compute, storage, managed databases and identity on Azure.',
                resources: [{ label: 'Azure fundamentals', url: 'https://learn.microsoft.com/en-us/training/azure/' }],
                skill: { name: 'Azure', category: 'CLOUD' },
              },
            ],
          },
          {
            slug: 'kubernetes',
            title: 'Kubernetes',
            summary: 'Running containers at scale: pods, deployments and services.',
            resources: [{ label: 'Kubernetes basics', url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/' }],
            skill: { name: 'Kubernetes', category: 'DEVOPS' },
            optional: true,
          },
        ],
      },
    ],
  },

  {
    slug: 'data-ml',
    title: 'Data & ML',
    tagline: 'Turn data into answers, then into models.',
    color: 'sun',
    roles: ['data scientist', 'data engineer', 'ml', 'machine learning', 'scientist'],
    sections: [
      {
        slug: 'python',
        title: 'Python and tools',
        blurb: 'The working language of data.',
        nodes: [
          {
            slug: 'python',
            title: 'Python',
            summary: 'Syntax, data structures, functions and modules.',
            resources: [{ label: 'The Python tutorial', url: 'https://docs.python.org/3/tutorial/' }],
            skill: { name: 'Python', category: 'LANGUAGE' },
            xp: 20,
          },
          {
            slug: 'notebooks',
            title: 'Notebooks',
            summary: 'Explore interactively in Jupyter, then move what works into scripts.',
            resources: [{ label: 'Jupyter docs', url: 'https://docs.jupyter.org/en/latest/' }],
          },
          {
            slug: 'git',
            title: 'Git',
            summary: 'Version your analysis like code.',
            resources: [{ label: 'Pro Git book', url: 'https://git-scm.com/book/en/v2' }],
            skill: { name: 'Git', category: 'TOOL' },
          },
        ],
      },
      {
        slug: 'wrangling',
        title: 'Data wrangling',
        blurb: 'Most of the job is getting data into shape.',
        nodes: [
          {
            slug: 'sql',
            title: 'SQL',
            summary: 'Select, filter, join, group and window functions.',
            resources: [{ label: 'SQLBolt', url: 'https://sqlbolt.com/' }],
            skill: { name: 'SQL', category: 'DATABASE' },
            xp: 20,
          },
          {
            slug: 'numpy',
            title: 'NumPy',
            summary: 'Arrays and vectorized math.',
            resources: [{ label: 'NumPy for beginners', url: 'https://numpy.org/doc/stable/user/absolute_beginners.html' }],
            skill: { name: 'NumPy', category: 'TOOL' },
          },
          {
            slug: 'pandas',
            title: 'pandas',
            summary: 'DataFrames: load, clean, reshape and aggregate.',
            resources: [{ label: 'pandas: Getting started', url: 'https://pandas.pydata.org/docs/getting_started/index.html' }],
            skill: { name: 'pandas', category: 'TOOL' },
            xp: 20,
          },
          {
            slug: 'cleaning',
            title: 'Cleaning data',
            summary: 'Missing values, outliers, types and duplicates.',
            resources: [{ label: 'pandas: Missing data', url: 'https://pandas.pydata.org/docs/user_guide/missing_data.html' }],
          },
        ],
      },
      {
        slug: 'stats',
        title: 'Statistics and visuals',
        blurb: 'Know what the numbers can and cannot say.',
        nodes: [
          {
            slug: 'descriptive',
            shared: 'descriptive-stats',
            title: 'Descriptive statistics',
            summary: 'Distributions, mean versus median, variance and correlation.',
            resources: [{ label: 'Khan Academy: Statistics', url: 'https://www.khanacademy.org/math/statistics-probability' }],
          },
          {
            slug: 'inference',
            shared: 'ab-tests',
            title: 'Testing and experiments',
            summary: 'Hypothesis tests, confidence intervals and A/B tests.',
            resources: [{ label: 'Khan Academy: Inference', url: 'https://www.khanacademy.org/math/statistics-probability' }],
          },
          {
            slug: 'visualization',
            title: 'Visualization with Matplotlib',
            summary: 'Pick the chart that fits the question, and label it so it stands alone.',
            resources: [{ label: 'Matplotlib docs', url: 'https://matplotlib.org/stable/users/index.html' }],
            skill: { name: 'Matplotlib', category: 'TOOL' },
            options: [
              {
                slug: 'viz-tableau',
                title: 'Visualization with Tableau',
                summary: 'Dashboards that answer one question each, built in Tableau.',
                resources: [{ label: 'Tableau training', url: 'https://www.tableau.com/learn/training' }],
                skill: { name: 'Tableau', category: 'TOOL' },
              },
              {
                slug: 'viz-powerbi',
                title: 'Visualization with Power BI',
                summary: 'Reports and dashboards in Power BI, with clean data models.',
                resources: [{ label: 'Power BI learning', url: 'https://learn.microsoft.com/en-us/power-bi/' }],
                skill: { name: 'Power BI', category: 'TOOL' },
              },
            ],
          },
        ],
      },
      {
        slug: 'ml',
        title: 'Machine learning',
        blurb: 'Models that learn from examples.',
        nodes: [
          {
            slug: 'supervised',
            title: 'Supervised learning',
            summary: 'Regression and classification with scikit-learn.',
            resources: [{ label: 'scikit-learn: Supervised', url: 'https://scikit-learn.org/stable/supervised_learning.html' }],
            skill: { name: 'scikit-learn', category: 'FRAMEWORK' },
            xp: 25,
          },
          {
            slug: 'evaluation',
            title: 'Evaluating models',
            summary: 'Train/test splits, cross-validation and the right metric for the problem.',
            resources: [{ label: 'scikit-learn: Evaluation', url: 'https://scikit-learn.org/stable/modules/model_evaluation.html' }],
          },
          {
            slug: 'features',
            title: 'Feature engineering',
            summary: 'Encoding, scaling and building features from raw data.',
            resources: [{ label: 'scikit-learn: Preprocessing', url: 'https://scikit-learn.org/stable/modules/preprocessing.html' }],
          },
          {
            slug: 'unsupervised',
            title: 'Unsupervised learning',
            summary: 'Clustering and dimensionality reduction.',
            resources: [{ label: 'scikit-learn: Unsupervised', url: 'https://scikit-learn.org/stable/unsupervised_learning.html' }],
            optional: true,
          },
        ],
      },
      {
        slug: 'deep',
        title: 'Deep learning and LLMs',
        blurb: 'Neural networks and building with language models.',
        nodes: [
          {
            slug: 'pytorch',
            title: 'Neural networks with PyTorch',
            summary: 'Tensors, training loops and a first network.',
            resources: [{ label: 'PyTorch tutorials', url: 'https://pytorch.org/tutorials/' }],
            skill: { name: 'PyTorch', category: 'FRAMEWORK' },
            xp: 25,
            options: [
              {
                slug: 'tensorflow',
                title: 'Neural networks with TensorFlow',
                summary: 'Tensors, Keras models and a first training run.',
                resources: [{ label: 'TensorFlow tutorials', url: 'https://www.tensorflow.org/tutorials' }],
                skill: { name: 'TensorFlow', category: 'FRAMEWORK' },
              },
            ],
          },
          {
            slug: 'llm-apps',
            title: 'Building with LLMs',
            summary: 'Prompting, retrieval and evaluating outputs.',
            resources: [{ label: 'Hugging Face LLM course', url: 'https://huggingface.co/learn/llm-course' }],
            optional: true,
          },
        ],
      },
      {
        slug: 'ship',
        title: 'Ship it',
        blurb: 'A model nobody can use does not count.',
        nodes: [
          {
            slug: 'serve',
            title: 'Serve a model',
            summary: 'Wrap a model in a small API so others can call it.',
            resources: [{ label: 'FastAPI tutorial', url: 'https://fastapi.tiangolo.com/tutorial/' }],
            skill: { name: 'FastAPI', category: 'FRAMEWORK' },
          },
          {
            slug: 'case-study',
            title: 'Write a case study',
            summary: 'One project, written up: the question, the data, what you tried and what you found.',
            resources: [],
            skill: { name: 'Communication', category: 'SOFT_SKILL' },
            xp: 25,
          },
        ],
      },
    ],
  },
  ...MORE_ROADMAPS,
]

export const DEFAULT_NODE_XP = 10

export function findRoadmap(slug: string) {
  return ROADMAPS.find((r) => r.slug === slug)
}

export function findNode(roadmap: Roadmap, nodeSlug: string) {
  for (const section of roadmap.sections) {
    const node = section.nodes.find((n) => n.slug === nodeSlug)
    if (node) return { section, node }
  }
  return null
}

// The option slugs of a choice node, default (the node itself) first.
export function optionSlugs(node: RoadmapNode) {
  return [node.slug, ...(node.options ?? []).map((o) => o.slug)]
}

// A topic as it is learned: the node with one of its options applied.
export function applyOption(node: RoadmapNode, optionSlug: string): RoadmapNode {
  const option = node.options?.find((o) => o.slug === optionSlug)
  if (!option) return node
  return { ...node, slug: option.slug, title: option.title, summary: option.summary, resources: option.resources, skill: option.skill }
}

// Finds a topic by its own slug or by one of its options' slugs.
export function findTopic(roadmap: Roadmap, slug: string) {
  for (const section of roadmap.sections) {
    for (const node of section.nodes) {
      if (node.slug === slug) return { section, node, topic: node }
      const option = node.options?.find((o) => o.slug === slug)
      if (option) return { section, node, topic: applyOption(node, slug) }
    }
  }
  return null
}

export function nodeXp(node: RoadmapNode) {
  return node.xp ?? DEFAULT_NODE_XP
}

// Suggest a technical roadmap for a free-text target role.
export function suggestRoadmap(targetRole: string | null | undefined): string {
  const role = (targetRole || '').toLowerCase()
  for (const r of ROADMAPS) {
    if (r.roles.some((k) => role.includes(k))) return r.slug
  }
  return 'job-search'
}
