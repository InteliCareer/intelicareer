// One skill dictionary for every text we read: resumes, job posts and the
// descriptions pasted into applications. Names match the Skill table (and the
// seed), so detected skills line up with the Skill Gap and the roadmaps.

import type { SkillCategory } from '../data/roadmaps'

export interface CatalogSkill {
  name: string
  category: SkillCategory
  // Lowercase phrases matched on word boundaries.
  aliases?: string[]
  // For ambiguous words ("Go", "Express"): a case-sensitive pattern instead.
  pattern?: RegExp
  docs?: string
}

export const SKILL_CATALOG: CatalogSkill[] = [
  // Languages
  { name: 'JavaScript', category: 'LANGUAGE', aliases: ['javascript', 'ecmascript', 'es6'], docs: 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript' },
  { name: 'TypeScript', category: 'LANGUAGE', aliases: ['typescript'], docs: 'https://www.typescriptlang.org/docs/' },
  { name: 'Python', category: 'LANGUAGE', aliases: ['python'], docs: 'https://docs.python.org/3/tutorial/' },
  { name: 'Go', category: 'LANGUAGE', aliases: ['golang'], pattern: /\bGo\b(?=\s*(?:[,/)]|and\b|or\b|developer|engineer|services|microservices|backend))/, docs: 'https://go.dev/tour/' },
  { name: 'Rust', category: 'LANGUAGE', aliases: ['rust'], docs: 'https://doc.rust-lang.org/book/' },
  { name: 'Java', category: 'LANGUAGE', aliases: ['java'], docs: 'https://dev.java/learn/' },
  { name: 'C#', category: 'LANGUAGE', aliases: ['c#', '.net', 'dotnet', 'asp.net'], docs: 'https://learn.microsoft.com/en-us/dotnet/csharp/' },
  { name: 'Ruby', category: 'LANGUAGE', aliases: ['ruby'], docs: 'https://www.ruby-lang.org/en/documentation/' },
  { name: 'PHP', category: 'LANGUAGE', aliases: ['php'], docs: 'https://www.php.net/manual/en/getting-started.php' },
  { name: 'Swift', category: 'LANGUAGE', aliases: ['swiftui'], pattern: /\bSwift\b/, docs: 'https://www.swift.org/getting-started/' },
  { name: 'Kotlin', category: 'LANGUAGE', aliases: ['kotlin'], docs: 'https://kotlinlang.org/docs/getting-started.html' },
  { name: 'Scala', category: 'LANGUAGE', aliases: ['scala'], docs: 'https://docs.scala-lang.org/' },
  { name: 'HTML', category: 'LANGUAGE', aliases: ['html', 'html5'], docs: 'https://developer.mozilla.org/en-US/docs/Learn/HTML' },
  { name: 'CSS', category: 'LANGUAGE', aliases: ['css', 'css3', 'sass', 'scss'], docs: 'https://developer.mozilla.org/en-US/docs/Learn/CSS' },
  { name: 'SQL', category: 'DATABASE', aliases: ['sql'], docs: 'https://sqlbolt.com/' },

  // Frameworks and runtimes
  { name: 'React', category: 'FRAMEWORK', aliases: ['react', 'react.js', 'reactjs'], docs: 'https://react.dev/learn' },
  { name: 'Next.js', category: 'FRAMEWORK', aliases: ['next.js', 'nextjs'], docs: 'https://nextjs.org/docs' },
  { name: 'Vue.js', category: 'FRAMEWORK', aliases: ['vue', 'vue.js', 'vuejs', 'nuxt'], docs: 'https://vuejs.org/guide/introduction.html' },
  { name: 'Angular', category: 'FRAMEWORK', aliases: ['angular'], docs: 'https://angular.dev/tutorials' },
  { name: 'Svelte', category: 'FRAMEWORK', aliases: ['svelte', 'sveltekit'], docs: 'https://svelte.dev/tutorial' },
  { name: 'Node.js', category: 'FRAMEWORK', aliases: ['node.js', 'nodejs', 'node'], docs: 'https://nodejs.org/en/learn' },
  { name: 'Express.js', category: 'FRAMEWORK', aliases: ['express.js', 'expressjs'], pattern: /\bExpress\b/, docs: 'https://expressjs.com/en/guide/routing.html' },
  { name: 'NestJS', category: 'FRAMEWORK', aliases: ['nestjs', 'nest.js'], docs: 'https://docs.nestjs.com/' },
  { name: 'Django', category: 'FRAMEWORK', aliases: ['django'], docs: 'https://docs.djangoproject.com/en/stable/intro/tutorial01/' },
  { name: 'FastAPI', category: 'FRAMEWORK', aliases: ['fastapi'], docs: 'https://fastapi.tiangolo.com/tutorial/' },
  { name: 'Flask', category: 'FRAMEWORK', aliases: ['flask'], docs: 'https://flask.palletsprojects.com/' },
  { name: 'Spring Boot', category: 'FRAMEWORK', aliases: ['spring boot', 'spring framework', 'spring'], docs: 'https://spring.io/guides/gs/spring-boot' },
  { name: 'Ruby on Rails', category: 'FRAMEWORK', aliases: ['rails', 'ruby on rails'], docs: 'https://guides.rubyonrails.org/getting_started.html' },
  { name: 'Laravel', category: 'FRAMEWORK', aliases: ['laravel'], docs: 'https://laravel.com/docs' },
  { name: 'Gin', category: 'FRAMEWORK', aliases: ['gin-gonic'], pattern: /\bGin\b/, docs: 'https://gin-gonic.com/docs/' },
  { name: 'ASP.NET Core', category: 'FRAMEWORK', aliases: ['asp.net core'], docs: 'https://learn.microsoft.com/en-us/aspnet/core/' },
  { name: 'Tailwind CSS', category: 'FRAMEWORK', aliases: ['tailwind', 'tailwindcss'], docs: 'https://tailwindcss.com/docs' },
  { name: 'React Native', category: 'FRAMEWORK', aliases: ['react native'], docs: 'https://reactnative.dev/docs/getting-started' },
  { name: 'scikit-learn', category: 'FRAMEWORK', aliases: ['scikit-learn', 'sklearn', 'scikit learn'], docs: 'https://scikit-learn.org/stable/getting_started.html' },
  { name: 'PyTorch', category: 'FRAMEWORK', aliases: ['pytorch'], docs: 'https://pytorch.org/tutorials/' },
  { name: 'TensorFlow', category: 'FRAMEWORK', aliases: ['tensorflow', 'keras'], docs: 'https://www.tensorflow.org/tutorials' },

  // Databases and data
  { name: 'PostgreSQL', category: 'DATABASE', aliases: ['postgresql', 'postgres'], docs: 'https://www.postgresql.org/docs/current/tutorial.html' },
  { name: 'MySQL', category: 'DATABASE', aliases: ['mysql', 'mariadb'], docs: 'https://dev.mysql.com/doc/' },
  { name: 'MongoDB', category: 'DATABASE', aliases: ['mongodb', 'mongo', 'mongoose'], docs: 'https://www.mongodb.com/docs/manual/tutorial/getting-started/' },
  { name: 'Redis', category: 'DATABASE', aliases: ['redis'], docs: 'https://redis.io/docs/latest/develop/' },
  { name: 'SQLite', category: 'DATABASE', aliases: ['sqlite'], docs: 'https://www.sqlite.org/docs.html' },
  { name: 'Elasticsearch', category: 'DATABASE', aliases: ['elasticsearch', 'opensearch'], docs: 'https://www.elastic.co/guide/index.html' },
  { name: 'DynamoDB', category: 'DATABASE', aliases: ['dynamodb'], docs: 'https://docs.aws.amazon.com/dynamodb/' },
  { name: 'Kafka', category: 'TOOL', aliases: ['kafka'], docs: 'https://kafka.apache.org/quickstart' },
  { name: 'RabbitMQ', category: 'TOOL', aliases: ['rabbitmq'], docs: 'https://www.rabbitmq.com/tutorials' },
  { name: 'pandas', category: 'TOOL', aliases: ['pandas'], docs: 'https://pandas.pydata.org/docs/getting_started/index.html' },
  { name: 'NumPy', category: 'TOOL', aliases: ['numpy'], docs: 'https://numpy.org/doc/stable/user/absolute_beginners.html' },
  { name: 'Matplotlib', category: 'TOOL', aliases: ['matplotlib', 'seaborn'], docs: 'https://matplotlib.org/stable/users/index.html' },
  { name: 'Jupyter', category: 'TOOL', aliases: ['jupyter'], docs: 'https://docs.jupyter.org/en/latest/' },
  { name: 'Spark', category: 'TOOL', aliases: ['apache spark', 'pyspark', 'spark'], docs: 'https://spark.apache.org/docs/latest/quick-start.html' },
  { name: 'Airflow', category: 'TOOL', aliases: ['airflow'], docs: 'https://airflow.apache.org/docs/' },
  { name: 'dbt', category: 'TOOL', aliases: ['dbt'], docs: 'https://docs.getdbt.com/docs/introduction' },
  { name: 'Tableau', category: 'TOOL', aliases: ['tableau'], docs: 'https://www.tableau.com/learn/training' },
  { name: 'Power BI', category: 'TOOL', aliases: ['power bi', 'powerbi'], docs: 'https://learn.microsoft.com/en-us/power-bi/' },
  { name: 'LLMs', category: 'TOOL', aliases: ['llm', 'llms', 'large language model', 'large language models', 'genai', 'generative ai', 'rag'], docs: 'https://huggingface.co/learn/llm-course' },

  // Cloud and DevOps
  { name: 'AWS', category: 'CLOUD', aliases: ['aws', 'amazon web services', 'ec2', 'lambda'], docs: 'https://aws.amazon.com/getting-started/' },
  { name: 'Google Cloud', category: 'CLOUD', aliases: ['gcp', 'google cloud'], docs: 'https://cloud.google.com/docs/get-started' },
  { name: 'Azure', category: 'CLOUD', aliases: ['azure'], docs: 'https://learn.microsoft.com/en-us/azure/' },
  { name: 'Vercel', category: 'CLOUD', aliases: ['vercel'], docs: 'https://vercel.com/docs' },
  { name: 'Docker', category: 'DEVOPS', aliases: ['docker', 'containers', 'containerization'], docs: 'https://docs.docker.com/get-started/' },
  { name: 'Kubernetes', category: 'DEVOPS', aliases: ['kubernetes', 'k8s'], docs: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/' },
  { name: 'CI/CD', category: 'DEVOPS', aliases: ['ci/cd', 'continuous integration', 'continuous delivery'], docs: 'https://docs.github.com/en/actions' },
  { name: 'GitHub Actions', category: 'DEVOPS', aliases: ['github actions'], docs: 'https://docs.github.com/en/actions' },
  { name: 'Terraform', category: 'DEVOPS', aliases: ['terraform'], docs: 'https://developer.hashicorp.com/terraform/tutorials' },
  { name: 'Linux', category: 'TOOL', aliases: ['linux', 'bash', 'unix'], docs: 'https://linuxjourney.com/' },
  { name: 'Git', category: 'TOOL', aliases: ['git'], docs: 'https://git-scm.com/book/en/v2' },

  // APIs, testing, practice
  { name: 'REST APIs', category: 'TOOL', aliases: ['rest api', 'rest apis', 'restful', 'rest/json'], docs: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods' },
  { name: 'GraphQL', category: 'TOOL', aliases: ['graphql'], docs: 'https://graphql.org/learn/' },
  { name: 'gRPC', category: 'TOOL', aliases: ['grpc'], docs: 'https://grpc.io/docs/what-is-grpc/introduction/' },
  { name: 'Microservices', category: 'METHODOLOGY', aliases: ['microservices', 'microservice'], docs: 'https://microservices.io/' },
  { name: 'TDD', category: 'METHODOLOGY', aliases: ['tdd', 'test-driven', 'unit testing', 'unit tests', 'automated tests', 'automated testing'], docs: 'https://testing-library.com/docs/' },
  { name: 'Jest', category: 'TOOL', aliases: ['jest', 'vitest'], docs: 'https://jestjs.io/docs/getting-started' },
  { name: 'Playwright', category: 'TOOL', aliases: ['playwright'], docs: 'https://playwright.dev/docs/intro' },
  { name: 'Cypress', category: 'TOOL', aliases: ['cypress'], docs: 'https://docs.cypress.io/' },
  { name: 'Selenium', category: 'TOOL', aliases: ['selenium'], docs: 'https://www.selenium.dev/documentation/' },
  { name: 'Figma', category: 'TOOL', aliases: ['figma'], docs: 'https://help.figma.com/' },
  { name: 'Agile', category: 'METHODOLOGY', aliases: ['agile', 'scrum', 'kanban'], docs: 'https://www.atlassian.com/agile' },
  { name: 'System Design', category: 'SOFT_SKILL', aliases: ['system design', 'distributed systems', 'scalable systems'], docs: 'https://github.com/donnemartin/system-design-primer' },
  // QA, DevOps, security, web3, mobile, analytics, AI
  { name: 'Postman', category: 'TOOL', aliases: ['postman'], docs: 'https://learning.postman.com/docs/getting-started/overview/' },
  { name: 'k6', category: 'TOOL', aliases: ['k6', 'jmeter', 'load testing'], docs: 'https://grafana.com/docs/k6/latest/' },
  { name: 'Appium', category: 'TOOL', aliases: ['appium'], docs: 'https://appium.io/docs/en/latest/' },
  { name: 'Networking', category: 'TOOL', aliases: ['tcp/ip', 'networking', 'network protocols', 'dns'], docs: 'https://www.cloudflare.com/learning/' },
  { name: 'Prometheus', category: 'DEVOPS', aliases: ['prometheus', 'grafana', 'datadog', 'observability'], docs: 'https://prometheus.io/docs/introduction/overview/' },
  { name: 'SIEM', category: 'TOOL', aliases: ['siem', 'splunk', 'sentinel', 'qradar', 'elastic security'], docs: 'https://www.splunk.com/en_us/training/free-courses/overview.html' },
  { name: 'Nmap', category: 'TOOL', aliases: ['nmap', 'wireshark', 'metasploit'], docs: 'https://nmap.org/book/' },
  { name: 'Burp Suite', category: 'TOOL', aliases: ['burp suite', 'burp', 'owasp zap'], docs: 'https://portswigger.net/web-security' },
  { name: 'Ethereum', category: 'TOOL', aliases: ['ethereum', 'evm', 'blockchain', 'web3'], docs: 'https://ethereum.org/en/developers/docs/' },
  { name: 'Solidity', category: 'LANGUAGE', aliases: ['solidity', 'smart contracts', 'smart contract'], docs: 'https://docs.soliditylang.org/' },
  { name: 'Foundry', category: 'TOOL', aliases: ['foundry', 'forge'], docs: 'https://book.getfoundry.sh/' },
  { name: 'Hardhat', category: 'TOOL', aliases: ['hardhat', 'truffle'], docs: 'https://hardhat.org/docs' },
  { name: 'ethers.js', category: 'TOOL', aliases: ['ethers.js', 'ethers', 'viem', 'web3.js', 'wagmi'], docs: 'https://docs.ethers.org/v6/' },
  { name: 'Flutter', category: 'FRAMEWORK', aliases: ['flutter', 'dart'], docs: 'https://docs.flutter.dev/get-started' },
  { name: 'Excel', category: 'TOOL', aliases: ['excel', 'google sheets', 'spreadsheets'], docs: 'https://support.microsoft.com/en-us/excel' },
  { name: 'Vector databases', category: 'DATABASE', aliases: ['vector database', 'vector databases', 'pgvector', 'pinecone', 'weaviate', 'chroma', 'embeddings'], docs: 'https://www.pinecone.io/learn/' },
  { name: 'Communication', category: 'SOFT_SKILL', aliases: ['communication skills', 'communicator'] },
  { name: 'Problem Solving', category: 'SOFT_SKILL', aliases: ['problem solving', 'problem-solving'] },
]

// Bump when skills are added: jobs tagged before this date are re-tagged.
export const CATALOG_UPDATED = new Date('2026-12-19T20:00:00Z')

const BY_NAME = new Map(SKILL_CATALOG.map((s) => [s.name.toLowerCase(), s]))

export function catalogSkill(name: string) {
  return BY_NAME.get(name.toLowerCase())
}

export function skillSlug(name: string) {
  return name.toLowerCase().replace(/#/g, 'sharp').replace(/\+/g, 'plus').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

const SLUGS = new Map(SKILL_CATALOG.map((s) => [skillSlug(s.name), s]))
export function catalogSkillBySlug(slug: string) {
  return SLUGS.get(slug)
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

// Word boundaries that also respect "." "#" and "/" inside names like
// "node.js", "c#" and "ci/cd".
const MATCHERS = SKILL_CATALOG.map((skill) => {
  const alts = (skill.aliases ?? []).map(escape)
  const loose = alts.length
    ? new RegExp(`(?<![a-z0-9])(?:${alts.join('|')})(?![a-z0-9#+])`, 'g')
    : null
  return { skill, loose, strict: skill.pattern ? new RegExp(skill.pattern.source, 'g') : null }
})

export interface DetectedSkill { name: string; category: SkillCategory; mentions: number }

// Every catalog skill named in the text, most mentioned first.
export function extractSkills(text: string | null | undefined): DetectedSkill[] {
  if (!text) return []
  const lower = text.toLowerCase()
  const found: DetectedSkill[] = []
  for (const { skill, loose, strict } of MATCHERS) {
    const mentions = (loose ? lower.match(loose)?.length ?? 0 : 0) + (strict ? text.match(strict)?.length ?? 0 : 0)
    if (mentions > 0) found.push({ name: skill.name, category: skill.category, mentions })
  }
  // "Next.js" and "Node.js" imply their base language.
  const names = new Set(found.map((f) => f.name))
  const implies: [string, string][] = [['Next.js', 'React'], ['TypeScript', 'JavaScript'], ['React', 'JavaScript'], ['Node.js', 'JavaScript']]
  for (const [has, base] of implies) {
    if (names.has(has) && !names.has(base)) {
      const s = catalogSkill(base)!
      found.push({ name: s.name, category: s.category, mentions: 1 })
      names.add(base)
    }
  }
  return found.sort((a, b) => b.mentions - a.mentions)
}
