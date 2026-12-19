// More career paths for juniors. Same rules as data/roadmaps.ts: slugs are
// permanent (progress is keyed on them), a url starting with "/" is a page
// inside the app.

import type { Roadmap, RoadmapNode, RoadmapResource, SkillCategory } from './roadmaps'

type Extra = Partial<Omit<RoadmapNode, 'slug' | 'title' | 'summary' | 'resources'>>

const n = (slug: string, title: string, summary: string, resources: [string, string][], extra: Extra = {}): RoadmapNode => ({
  slug, title, summary, resources: resources.map(([label, url]): RoadmapResource => ({ label, url })), ...extra,
})
const sk = (name: string, category: SkillCategory) => ({ name, category })
const MDN = 'https://developer.mozilla.org/en-US/docs'

export const MORE_ROADMAPS: Roadmap[] = [
  // ── QA & Test Automation ────────────────────────────────────────────────
  {
    slug: 'qa',
    title: 'QA & Test Automation',
    tagline: 'Find the bugs before users do, then automate the hunt.',
    color: 'sky',
    roles: ['qa', 'quality assurance', 'tester', 'test', 'testing', 'sdet', 'test automation'],
    sections: [
      {
        slug: 'testing-basics', title: 'Testing fundamentals', blurb: 'What to test, how deep, and how to say what broke.',
        nodes: [
          n('what-to-test', 'Why and what we test', 'Unit, integration and end-to-end tests, and the test pyramid that balances them.', [['The practical test pyramid', 'https://martinfowler.com/articles/practical-test-pyramid.html']]),
          n('test-design', 'Designing test cases', 'Equivalence classes, boundary values and edge cases: fewer tests that catch more.', [['ISTQB Foundation syllabus', 'https://www.istqb.org/certifications/certified-tester-foundation-level']]),
          n('bug-reports', 'Writing good bug reports', 'Steps to reproduce, expected versus actual, and evidence a developer can act on.', [['Bug writing guidelines', 'https://bugzilla.mozilla.org/page.cgi?id=bug-writing.html']], { xp: 15 }),
          n('agile-qa', 'QA in an agile team', 'Where testing fits in a sprint: refining stories, acceptance criteria and demos.', [['Agile at Atlassian', 'https://www.atlassian.com/agile']], { skill: sk('Agile', 'METHODOLOGY') }),
        ],
      },
      {
        slug: 'code', title: 'Code for testers', blurb: 'Enough programming to automate anything.',
        nodes: [
          n('language', 'JavaScript', 'Variables, functions, arrays, objects and async code: what test frameworks are written in.', [['MDN: JavaScript', `${MDN}/Learn/JavaScript`]], {
            skill: sk('JavaScript', 'LANGUAGE'), xp: 20,
            options: [{ slug: 'language-python', title: 'Python', summary: 'Readable syntax and pytest, a favourite for API and data testing.', resources: [{ label: 'The Python tutorial', url: 'https://docs.python.org/3/tutorial/' }], skill: sk('Python', 'LANGUAGE') }],
          }),
          n('git', 'Git', 'Branches, commits and pull requests: tests live in the repo next to the code.', [['Pro Git book', 'https://git-scm.com/book/en/v2']], { skill: sk('Git', 'TOOL') }),
          n('http', 'HTTP and APIs', 'Requests, responses, status codes and JSON: the layer most bugs travel through.', [['MDN: HTTP', `${MDN}/Web/HTTP`]], { shared: 'http' }),
        ],
      },
      {
        slug: 'automation', title: 'Test automation', blurb: 'Let the computer click through it for you.',
        nodes: [
          n('api-testing', 'API testing with Postman', 'Collections, environments, assertions and running them from the command line.', [['Postman learning center', 'https://learning.postman.com/docs/getting-started/overview/']], { skill: sk('Postman', 'TOOL') }),
          n('e2e', 'End-to-end tests with Playwright', 'Locators, assertions, waiting the right way and testing across browsers.', [['Playwright docs', 'https://playwright.dev/docs/intro']], {
            skill: sk('Playwright', 'TOOL'), xp: 25,
            options: [
              { slug: 'e2e-cypress', title: 'End-to-end tests with Cypress', summary: 'Commands, fixtures and the interactive runner.', resources: [{ label: 'Cypress docs', url: 'https://docs.cypress.io/' }], skill: sk('Cypress', 'TOOL') },
              { slug: 'e2e-selenium', title: 'End-to-end tests with Selenium', summary: 'WebDriver, waits and page objects: still common in larger companies.', resources: [{ label: 'Selenium docs', url: 'https://www.selenium.dev/documentation/' }], skill: sk('Selenium', 'TOOL') },
            ],
          }),
          n('unit', 'Unit tests', 'Fast tests for single functions with Jest or Vitest.', [['Jest: Getting started', 'https://jestjs.io/docs/getting-started']], { skill: sk('Jest', 'TOOL') }),
          n('page-objects', 'Page objects and test data', 'Keep tests readable and stable as the app grows.', [['Playwright: Page object models', 'https://playwright.dev/docs/pom']]),
        ],
      },
      {
        slug: 'pipeline', title: 'Tests in the pipeline', blurb: 'Tests only help if they run on every change.',
        nodes: [
          n('ci', 'Run tests in CI', 'A workflow that runs your suite on every pull request and blocks broken code.', [['GitHub Actions docs', 'https://docs.github.com/en/actions']], { skill: sk('GitHub Actions', 'DEVOPS') }),
          n('flaky', 'Flaky tests and reports', 'Why tests fail randomly, how to fix them, and reports people actually read.', [['Playwright: Retries', 'https://playwright.dev/docs/test-retries']]),
          n('performance', 'Performance testing basics', 'Load, stress and response times with k6.', [['k6 docs', 'https://grafana.com/docs/k6/latest/']], { skill: sk('k6', 'TOOL'), optional: true }),
        ],
      },
      {
        slug: 'show-qa', title: 'Show your work', blurb: 'A public test suite beats a line on a resume.',
        nodes: [
          n('portfolio-suite', 'Build a public test suite', 'Automate a demo shop (UI and API tests, running in CI) and put it on GitHub.', [['Sauce Demo practice site', 'https://www.saucedemo.com/']], { xp: 30 }),
          n('mobile-testing', 'Mobile app testing', 'Appium basics and testing on real devices.', [['Appium docs', 'https://appium.io/docs/en/latest/']], { skill: sk('Appium', 'TOOL'), optional: true }),
        ],
      },
    ],
  },

  // ── DevOps & Cloud ──────────────────────────────────────────────────────
  {
    slug: 'devops',
    title: 'DevOps & Cloud',
    tagline: 'Get code from a laptop to production, safely and often.',
    color: 'indigo',
    roles: ['devops', 'sre', 'site reliability', 'platform', 'infrastructure', 'cloud', 'release'],
    sections: [
      {
        slug: 'foundations', title: 'Foundations', blurb: 'The machine, the network and the terminal.',
        nodes: [
          n('terminal', 'Linux and the terminal', 'Files, processes, permissions, services and SSH.', [['Linux Journey', 'https://linuxjourney.com/']], { skill: sk('Linux', 'TOOL'), xp: 20 }),
          n('networking', 'Networking basics', 'IP addresses, DNS, ports, TCP and what a load balancer does.', [['Cloudflare Learning Center', 'https://www.cloudflare.com/learning/']], { skill: sk('Networking', 'TOOL') }),
          n('git', 'Git', 'Branches, pull requests and resolving conflicts.', [['Pro Git book', 'https://git-scm.com/book/en/v2']], { skill: sk('Git', 'TOOL') }),
          n('scripting', 'Shell scripting', 'Automate the boring parts with Bash scripts.', [['LinuxCommand: the shell', 'https://linuxcommand.org/lc3_learning_the_shell.php']], { shared: 'bash' }),
        ],
      },
      {
        slug: 'containers', title: 'Containers', blurb: 'Package an app so it runs the same everywhere.',
        nodes: [
          n('docker', 'Docker', 'Images, containers, Dockerfiles and volumes.', [['Docker: Get started', 'https://docs.docker.com/get-started/']], { skill: sk('Docker', 'DEVOPS'), xp: 25 }),
          n('compose', 'Docker Compose', 'Run an app with its database and cache in one command.', [['Docker Compose docs', 'https://docs.docker.com/compose/']]),
        ],
      },
      {
        slug: 'cicd', title: 'CI/CD', blurb: 'Every change tested and shipped by a pipeline.',
        nodes: [
          n('ci', 'Continuous integration', 'Build and test on every push with GitHub Actions.', [['GitHub Actions docs', 'https://docs.github.com/en/actions']], { skill: sk('GitHub Actions', 'DEVOPS'), xp: 20 }),
          n('deploys', 'Deploy strategies', 'Rolling, blue-green and canary deploys, and how to roll back.', [['Martin Fowler: Blue-green', 'https://martinfowler.com/bliki/BlueGreenDeployment.html']], { skill: sk('CI/CD', 'DEVOPS') }),
        ],
      },
      {
        slug: 'cloud', title: 'Cloud', blurb: 'Rent the data centre, write it as code.',
        nodes: [
          n('cloud', 'AWS', 'Compute, storage, networking and IAM on AWS.', [['AWS: Getting started', 'https://aws.amazon.com/getting-started/']], {
            skill: sk('AWS', 'CLOUD'), xp: 25,
            options: [
              { slug: 'cloud-gcp', title: 'Google Cloud', summary: 'Compute, storage, networking and IAM on Google Cloud.', resources: [{ label: 'Google Cloud: Get started', url: 'https://cloud.google.com/docs/get-started' }], skill: sk('Google Cloud', 'CLOUD') },
              { slug: 'cloud-azure', title: 'Azure', summary: 'Compute, storage, networking and identity on Azure.', resources: [{ label: 'Azure fundamentals', url: 'https://learn.microsoft.com/en-us/training/azure/' }], skill: sk('Azure', 'CLOUD') },
            ],
          }),
          n('iac', 'Infrastructure as code', 'Describe servers and networks in Terraform and review them like code.', [['Terraform tutorials', 'https://developer.hashicorp.com/terraform/tutorials']], { skill: sk('Terraform', 'DEVOPS') }),
          n('cloud-cert', 'A first cloud certification', 'An entry certification (AWS Cloud Practitioner or AZ-900) gives structure and a line on the resume.', [['AWS Cloud Practitioner', 'https://aws.amazon.com/certification/certified-cloud-practitioner/']], { optional: true }),
        ],
      },
      {
        slug: 'operate', title: 'Run it', blurb: 'Keep it up, and know when it is not.',
        nodes: [
          n('kubernetes', 'Kubernetes', 'Pods, deployments, services and when you do not need it.', [['Kubernetes basics', 'https://kubernetes.io/docs/tutorials/kubernetes-basics/']], { skill: sk('Kubernetes', 'DEVOPS') }),
          n('observability', 'Monitoring and logs', 'Metrics, logs, dashboards and alerts with Prometheus and Grafana.', [['Prometheus: Getting started', 'https://prometheus.io/docs/prometheus/latest/getting_started/']], { skill: sk('Prometheus', 'DEVOPS') }),
          n('incidents', 'On-call and incidents', 'What happens when production breaks, and blameless postmortems.', [['Google SRE book', 'https://sre.google/sre-book/table-of-contents/']]),
          n('project', 'Ship a project with a pipeline', 'Containerize an app, deploy it to the cloud with Terraform and CI, add monitoring.', [], { xp: 30 }),
        ],
      },
    ],
  },

  // ── Cybersecurity ───────────────────────────────────────────────────────
  {
    slug: 'cybersecurity',
    title: 'Cybersecurity',
    tagline: 'Understand how attacks work so you can stop them.',
    color: 'rose',
    roles: ['security', 'cybersecurity', 'cyber', 'soc', 'pentest', 'pentester', 'penetration', 'appsec', 'infosec', 'incident response', 'detection'],
    sections: [
      {
        slug: 'foundations', title: 'Foundations', blurb: 'You cannot defend what you do not understand.',
        nodes: [
          n('networking', 'Networking basics', 'IP, DNS, TCP/UDP, ports and how traffic moves: most attacks travel over the network.', [['Cloudflare Learning Center', 'https://www.cloudflare.com/learning/']], { skill: sk('Networking', 'TOOL'), xp: 20 }),
          n('terminal', 'Linux and the terminal', 'Users, permissions, processes and logs on Linux.', [['Linux Journey', 'https://linuxjourney.com/']], { skill: sk('Linux', 'TOOL') }),
          n('concepts', 'Core security concepts', 'Confidentiality, integrity, availability, threats, risk and the main frameworks.', [['NIST Cybersecurity Framework', 'https://www.nist.gov/cyberframework']]),
          n('python', 'Python for security', 'Scripts to parse logs, call APIs and automate checks.', [['The Python tutorial', 'https://docs.python.org/3/tutorial/']], { skill: sk('Python', 'LANGUAGE') }),
        ],
      },
      {
        slug: 'defense', title: 'Defend (blue team)', blurb: 'Most junior security jobs start here.',
        nodes: [
          n('soc', 'How a SOC works', 'Alerts, triage, escalation and shifts: the day-to-day of a security operations centre.', [['TryHackMe: SOC Level 1', 'https://tryhackme.com/path/outline/soclevel1']]),
          n('siem', 'Logs and SIEM', 'Collect logs, search them and write detections.', [['Splunk free training', 'https://www.splunk.com/en_us/training/free-courses/overview.html']], { skill: sk('SIEM', 'TOOL'), xp: 20 }),
          n('incident-response', 'Incident response basics', 'Prepare, detect, contain, recover and learn.', [['NIST SP 800-61', 'https://csrc.nist.gov/pubs/sp/800/61/r2/final']]),
        ],
      },
      {
        slug: 'offense', title: 'Attack to understand (red team)', blurb: 'Think like an attacker, always with permission.',
        nodes: [
          n('owasp', 'Web vulnerabilities (OWASP Top 10)', 'Injection, broken access control, XSS and the rest of the list.', [['OWASP Top 10', 'https://owasp.org/www-project-top-ten/']], { shared: 'owasp', xp: 20 }),
          n('recon', 'Recon and scanning with Nmap', 'Find hosts, open ports and services on a network you are allowed to test.', [['Nmap book', 'https://nmap.org/book/']], { skill: sk('Nmap', 'TOOL') }),
          n('burp', 'Testing web apps with Burp Suite', 'Intercept and change requests to find real bugs.', [['PortSwigger Web Security Academy', 'https://portswigger.net/web-security']], { skill: sk('Burp Suite', 'TOOL') }),
          n('ctf', 'Practise with CTFs', 'Capture-the-flag challenges: safe, legal practice that shows up on a resume.', [['picoCTF', 'https://picoctf.org/']], { xp: 20 }),
        ],
      },
      {
        slug: 'appsec', title: 'Secure the code', blurb: 'Fix the bug class, not just the bug.',
        nodes: [
          n('auth', 'Authentication and sessions', 'Passwords, sessions, tokens, MFA and where they go wrong.', [['OWASP: Authentication cheat sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html']], { shared: 'auth' }),
          n('crypto', 'Cryptography basics', 'Hashing, symmetric and public-key encryption, and TLS.', [['Khan Academy: Cryptography', 'https://www.khanacademy.org/computing/computer-science/cryptography']]),
          n('cloud-security', 'Cloud security basics', 'IAM, least privilege and the shared responsibility model.', [['AWS: Security pillar', 'https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html']], { optional: true }),
        ],
      },
      {
        slug: 'get-hired', title: 'Get hired', blurb: 'Proof you can do the work.',
        nodes: [
          n('cert', 'A first certification', 'An entry certification (ISC2 CC or CompTIA Security+) is often a filter for junior roles.', [['ISC2 Certified in Cybersecurity', 'https://www.isc2.org/certifications/cc']], { xp: 25 }),
          n('writeups', 'Write up what you learn', 'Blog posts on CTFs and labs: they show how you think.', [], { xp: 25, skill: sk('Communication', 'SOFT_SKILL') }),
          n('homelab', 'Build a home lab', 'A few virtual machines to attack, defend and log.', [['TryHackMe', 'https://tryhackme.com/']], { optional: true }),
        ],
      },
    ],
  },

  // ── Blockchain & Web3 ───────────────────────────────────────────────────
  {
    slug: 'blockchain',
    title: 'Blockchain & Web3',
    tagline: 'Build and secure programs that run on a blockchain.',
    color: 'lime',
    roles: ['blockchain', 'web3', 'smart contract', 'solidity', 'crypto', 'defi', 'protocol engineer'],
    sections: [
      {
        slug: 'how-it-works', title: 'How blockchains work', blurb: 'Blocks, keys and why anyone trusts them.',
        nodes: [
          n('basics', 'Blocks, hashes and consensus', 'What a blockchain stores, how blocks link, and how nodes agree.', [['ethereum.org: Intro to Ethereum', 'https://ethereum.org/en/developers/docs/intro-to-ethereum/']]),
          n('evm', 'Ethereum and the EVM', 'Accounts, gas and the virtual machine that runs smart contracts.', [['ethereum.org: The EVM', 'https://ethereum.org/en/developers/docs/evm/']], { skill: sk('Ethereum', 'TOOL'), xp: 20 }),
          n('wallets', 'Wallets, keys and transactions', 'Private keys, signatures, and what happens when you press send.', [['ethereum.org: Accounts', 'https://ethereum.org/en/developers/docs/accounts/']]),
        ],
      },
      {
        slug: 'contracts', title: 'Smart contracts', blurb: 'Code that holds money cannot have bugs.',
        nodes: [
          n('solidity', 'Solidity', 'Types, functions, storage, events and modifiers.', [['Solidity docs', 'https://docs.soliditylang.org/']], { skill: sk('Solidity', 'LANGUAGE'), xp: 25 }),
          n('tooling', 'Foundry', 'Compile, test and deploy contracts from the command line.', [['Foundry book', 'https://book.getfoundry.sh/']], {
            skill: sk('Foundry', 'TOOL'),
            options: [{ slug: 'tooling-hardhat', title: 'Hardhat', summary: 'A JavaScript toolkit to compile, test and deploy contracts.', resources: [{ label: 'Hardhat docs', url: 'https://hardhat.org/docs' }], skill: sk('Hardhat', 'TOOL') }],
          }),
          n('tokens', 'Tokens: ERC-20 and ERC-721', 'The standards behind fungible tokens and NFTs, and using audited libraries.', [['ethereum.org: Token standards', 'https://ethereum.org/en/developers/docs/standards/tokens/']]),
          n('testing', 'Testing contracts', 'Unit tests, fuzzing and mainnet forks.', [['Foundry: Tests', 'https://book.getfoundry.sh/forge/tests']], { skill: sk('TDD', 'METHODOLOGY') }),
        ],
      },
      {
        slug: 'security', title: 'Contract security', blurb: 'Most of the money in web3 jobs is in not losing money.',
        nodes: [
          n('vulns', 'Common contract bugs', 'Reentrancy, access control, oracle manipulation and integer issues.', [['OpenZeppelin Ethernaut', 'https://ethernaut.openzeppelin.com/']], { xp: 25 }),
          n('openzeppelin', 'Audited building blocks', 'Use OpenZeppelin contracts instead of writing your own.', [['OpenZeppelin Contracts', 'https://docs.openzeppelin.com/contracts']]),
          n('audits', 'Read audit reports', 'Learn from real findings in public audit contests.', [['Code4rena reports', 'https://code4rena.com/reports']], { optional: true }),
        ],
      },
      {
        slug: 'dapps', title: 'Build a dApp', blurb: 'Contracts are only half an app.',
        nodes: [
          n('frontend', 'Connect a frontend', 'Read and write to contracts from a web app with ethers or viem.', [['ethers docs', 'https://docs.ethers.org/v6/']], { skill: sk('ethers.js', 'TOOL') }),
          n('indexing', 'Read chain data', 'Events, RPC providers and indexers for fast queries.', [['The Graph docs', 'https://thegraph.com/docs/']], { optional: true }),
          n('backend', 'Backend services for web3', 'APIs that watch the chain, sign nothing and cache everything.', [['ethereum.org: JSON-RPC', 'https://ethereum.org/en/developers/docs/apis/json-rpc/']], { skill: sk('REST APIs', 'TOOL') }),
        ],
      },
      {
        slug: 'ship', title: 'Ship it', blurb: 'Deployed and verified, or it did not happen.',
        nodes: [
          n('testnet', 'Deploy to a testnet', 'Deploy, verify the source and interact with your contract.', [['ethereum.org: Networks', 'https://ethereum.org/en/developers/docs/networks/']], { xp: 25 }),
          n('portfolio', 'Publish a dApp', 'A small, tested, deployed app with a readme that explains the design.', [], { xp: 30 }),
          n('layer2', 'Layer 2s and other chains', 'Rollups and why most apps deploy there now.', [['ethereum.org: Layer 2', 'https://ethereum.org/en/layer-2/']], { optional: true }),
        ],
      },
    ],
  },

  // ── Mobile ──────────────────────────────────────────────────────────────
  {
    slug: 'mobile',
    title: 'Mobile',
    tagline: 'Apps people carry in their pocket.',
    color: 'sky',
    roles: ['mobile', 'ios', 'android', 'react native', 'flutter'],
    sections: [
      {
        slug: 'foundations', title: 'Foundations', blurb: 'Pick a stack and learn how phones run apps.',
        nodes: [
          n('platforms', 'How mobile apps work', 'iOS and Android, the app lifecycle, permissions and stores.', [['Android: App fundamentals', 'https://developer.android.com/guide/components/fundamentals']]),
          n('stack', 'React Native', 'One JavaScript codebase for iOS and Android, close to React on the web.', [['React Native docs', 'https://reactnative.dev/docs/getting-started']], {
            skill: sk('React Native', 'FRAMEWORK'), xp: 25,
            options: [
              { slug: 'stack-flutter', title: 'Flutter', summary: 'Dart and widgets: one codebase, very fast UI.', resources: [{ label: 'Flutter docs', url: 'https://docs.flutter.dev/get-started' }], skill: sk('Flutter', 'FRAMEWORK') },
              { slug: 'stack-kotlin', title: 'Android with Kotlin', summary: 'Native Android with Kotlin and Jetpack Compose.', resources: [{ label: 'Android Basics with Compose', url: 'https://developer.android.com/courses/android-basics-compose/course' }], skill: sk('Kotlin', 'LANGUAGE') },
              { slug: 'stack-swift', title: 'iOS with Swift', summary: 'Native iOS with Swift and SwiftUI.', resources: [{ label: 'SwiftUI tutorials', url: 'https://developer.apple.com/tutorials/swiftui' }], skill: sk('Swift', 'LANGUAGE') },
            ],
          }),
          n('git', 'Git', 'Branches, commits and pull requests.', [['Pro Git book', 'https://git-scm.com/book/en/v2']], { skill: sk('Git', 'TOOL') }),
        ],
      },
      {
        slug: 'ui', title: 'Building screens', blurb: 'Layouts, navigation and state.',
        nodes: [
          n('layout', 'Layouts and components', 'Build screens from small reusable pieces that adapt to every phone.', [['React Native: Core components', 'https://reactnative.dev/docs/intro-react-native-components']]),
          n('navigation', 'Navigation between screens', 'Stacks, tabs and deep links.', [['React Navigation', 'https://reactnavigation.org/docs/getting-started']]),
          n('state', 'State and data', 'Local state, global state and loading data without freezing the UI.', [['React: Managing state', 'https://react.dev/learn/managing-state']]),
        ],
      },
      {
        slug: 'data', title: 'Data and APIs', blurb: 'Apps are mostly screens around data.',
        nodes: [
          n('apis', 'Calling APIs', 'Fetch data, handle errors and slow networks.', [['MDN: Fetch API', `${MDN}/Web/API/Fetch_API`]], { shared: 'http', skill: sk('REST APIs', 'TOOL') }),
          n('storage', 'Local storage and offline', 'Save data on the device so the app works on a train.', [['Expo: Storing data', 'https://docs.expo.dev/develop/user-interface/store-data/']]),
          n('auth', 'Login and secure storage', 'Sign-in flows and keeping tokens safe on the device.', [['OWASP Mobile Top 10', 'https://owasp.org/www-project-mobile-top-10/']], { shared: 'auth' }),
        ],
      },
      {
        slug: 'quality', title: 'Quality', blurb: 'Smooth, tested and accessible.',
        nodes: [
          n('testing', 'Testing mobile apps', 'Unit tests and a few end-to-end tests on a simulator.', [['React Native: Testing', 'https://reactnative.dev/docs/testing-overview']], { skill: sk('TDD', 'METHODOLOGY') }),
          n('performance', 'Performance and accessibility', 'Fast lists, small bundles, screen readers and big text.', [['React Native: Accessibility', 'https://reactnative.dev/docs/accessibility']], { shared: 'a11y' }),
        ],
      },
      {
        slug: 'ship', title: 'Ship it', blurb: 'An app in the store is a strong portfolio piece.',
        nodes: [
          n('stores', 'Publish to the stores', 'Builds, signing, screenshots and review guidelines.', [['Google Play: Publish your app', 'https://developer.android.com/studio/publish']], { xp: 25 }),
          n('project', 'Build a portfolio app', 'A small, polished app that solves one real problem.', [], { xp: 30 }),
        ],
      },
    ],
  },

  // ── Data Analyst ────────────────────────────────────────────────────────
  {
    slug: 'data-analyst',
    title: 'Data Analyst',
    tagline: 'Turn messy numbers into decisions people make.',
    color: 'teal',
    roles: ['data analyst', 'analyst', 'analytics', 'bi', 'business intelligence', 'reporting'],
    sections: [
      {
        slug: 'spreadsheets', title: 'Spreadsheets', blurb: 'Still the most used analytics tool in the world.',
        nodes: [
          n('excel', 'Spreadsheets for analysis', 'Formulas, cleaning, sorting and filtering in Excel or Google Sheets.', [['Excel help and learning', 'https://support.microsoft.com/en-us/excel']], { skill: sk('Excel', 'TOOL'), xp: 20 }),
          n('pivots', 'Pivot tables and lookups', 'Summaries in seconds, and joining tables with XLOOKUP.', [['Microsoft: Pivot tables', 'https://support.microsoft.com/en-us/office/create-a-pivottable-to-analyze-worksheet-data-a9a84538-bfe9-40a9-a8e9-f99134456576']]),
        ],
      },
      {
        slug: 'sql', title: 'SQL', blurb: 'Ask the database directly.',
        nodes: [
          n('sql', 'SQL', 'Select, filter, sort and group.', [['SQLBolt', 'https://sqlbolt.com/']], { skill: sk('SQL', 'DATABASE'), xp: 25 }),
          n('joins', 'Joins and aggregations', 'Combine tables and answer real business questions.', [['Mode SQL tutorial', 'https://mode.com/sql-tutorial/']]),
          n('windows', 'Window functions', 'Running totals, rankings and period-over-period changes.', [['PostgreSQL: Window functions', 'https://www.postgresql.org/docs/current/tutorial-window.html']], { optional: true }),
        ],
      },
      {
        slug: 'dashboards', title: 'Dashboards', blurb: 'Answers people can check on their own.',
        nodes: [
          n('bi', 'Dashboards in Tableau', 'Connect data, build views and publish a dashboard.', [['Tableau training', 'https://www.tableau.com/learn/training']], {
            skill: sk('Tableau', 'TOOL'), xp: 25,
            options: [{ slug: 'bi-powerbi', title: 'Dashboards in Power BI', summary: 'Data models, DAX basics and reports in Power BI.', resources: [{ label: 'Power BI learning', url: 'https://learn.microsoft.com/en-us/power-bi/' }], skill: sk('Power BI', 'TOOL') }],
          }),
          n('charts', 'Charts that answer questions', 'Pick the chart that fits the question, and cut everything else.', [['Data Viz Catalogue', 'https://datavizcatalogue.com/']]),
          n('story', 'Present your findings', 'One message per slide, the number first, and what to do about it.', [], { skill: sk('Communication', 'SOFT_SKILL') }),
        ],
      },
      {
        slug: 'stats', title: 'Statistics', blurb: 'Know when a change is real.',
        nodes: [
          n('descriptive', 'Descriptive statistics', 'Averages, medians, spread and distributions.', [['Khan Academy: Statistics', 'https://www.khanacademy.org/math/statistics-probability']], { shared: 'descriptive-stats' }),
          n('ab-tests', 'A/B tests', 'Experiments, significance and the mistakes that fool teams.', [['Khan Academy: Significance tests', 'https://www.khanacademy.org/math/statistics-probability/significance-tests-one-sample']], { shared: 'ab-tests' }),
          n('python', 'Python for analysis', 'pandas for the jobs spreadsheets struggle with.', [['pandas: Getting started', 'https://pandas.pydata.org/docs/getting_started/index.html']], { skill: sk('pandas', 'TOOL'), optional: true }),
        ],
      },
      {
        slug: 'get-hired', title: 'Get hired', blurb: 'Show a question, the data and the answer.',
        nodes: [
          n('metrics', 'Think like the business', 'Revenue, retention, conversion: the numbers managers care about.', []),
          n('case-study', 'An analysis case study', 'A public dataset, a clear question, a dashboard and a short write-up.', [['Kaggle datasets', 'https://www.kaggle.com/datasets']], { xp: 30 }),
        ],
      },
    ],
  },

  // ── UX/UI Design ────────────────────────────────────────────────────────
  {
    slug: 'ux-ui',
    title: 'UX/UI Design',
    tagline: 'Design products people understand on the first try.',
    color: 'rose',
    roles: ['ux', 'ui', 'product designer', 'ux designer', 'ui designer', 'designer', 'design'],
    sections: [
      {
        slug: 'foundations', title: 'Design foundations', blurb: 'The rules behind interfaces that feel right.',
        nodes: [
          n('ux-basics', 'What UX means', 'Usefulness, usability and how design decisions are made.', [['NN/g: Definition of UX', 'https://www.nngroup.com/articles/definition-user-experience/']]),
          n('visual', 'Visual design principles', 'Hierarchy, spacing, alignment, contrast and grids.', [['NN/g: Visual design principles', 'https://www.nngroup.com/articles/principles-visual-design/']], { xp: 20 }),
          n('type-color', 'Typography and color', 'Readable type scales and color systems with enough contrast.', [['Material: Typography', 'https://m3.material.io/styles/typography/overview']]),
        ],
      },
      {
        slug: 'research', title: 'Research', blurb: 'Design from what people do, not what we guess.',
        nodes: [
          n('interviews', 'User interviews', 'Ask open questions and listen for problems, not features.', [['NN/g: User interviews', 'https://www.nngroup.com/articles/user-interviews/']]),
          n('journeys', 'Personas and journeys', 'Map who uses the product and where they get stuck.', [['NN/g: Journey mapping', 'https://www.nngroup.com/articles/journey-mapping-101/']]),
          n('usability', 'Usability testing', 'Watch five people use it and fix what trips them up.', [['NN/g: Usability testing 101', 'https://www.nngroup.com/articles/usability-testing-101/']], { xp: 20 }),
        ],
      },
      {
        slug: 'figma', title: 'Figma', blurb: 'The tool almost every team uses.',
        nodes: [
          n('figma', 'Figma basics', 'Frames, layers, styles and sharing.', [['Figma help center', 'https://help.figma.com/']], { skill: sk('Figma', 'TOOL'), xp: 20 }),
          n('components', 'Components and auto layout', 'Reusable pieces that resize like real UI.', [['Figma: Auto layout', 'https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout']]),
          n('prototyping', 'Prototyping', 'Clickable flows to test ideas before anyone writes code.', [['Figma: Prototyping', 'https://help.figma.com/hc/en-us/articles/360040314193-Guide-to-prototyping-in-Figma']]),
        ],
      },
      {
        slug: 'systems', title: 'Design systems and handoff', blurb: 'Make it buildable.',
        nodes: [
          n('design-systems', 'Design systems', 'Tokens, components and guidelines shared by design and code.', [['Design Systems Repo', 'https://designsystemsrepo.com/']]),
          n('a11y', 'Accessibility', 'Contrast, focus, labels and designing for screen readers.', [['W3C: Accessibility intro', 'https://www.w3.org/WAI/fundamentals/accessibility-intro/']], { shared: 'a11y' }),
          n('handoff', 'Working with developers', 'Specs, states, edge cases and reviewing what was built.', []),
          n('html-css', 'HTML and CSS basics', 'Enough code to know what is easy and what is hard.', [['MDN: HTML', `${MDN}/Learn/HTML`]], { skill: sk('CSS', 'LANGUAGE'), optional: true }),
        ],
      },
      {
        slug: 'portfolio', title: 'Portfolio', blurb: 'Show the process, not just the pixels.',
        nodes: [
          n('case-study', 'A design case study', 'Problem, research, options, decision and outcome, told in one page.', [], { xp: 30 }),
          n('redesign', 'Redesign a real app', 'Pick a flow that annoys you, test it, redesign it, test again.', [], { xp: 25 }),
        ],
      },
    ],
  },

  // ── AI Engineering ──────────────────────────────────────────────────────
  {
    slug: 'ai-engineering',
    title: 'AI Engineering',
    tagline: 'Build products on top of large language models.',
    color: 'violet',
    roles: ['ai', 'ai engineer', 'llm', 'genai', 'applied ai', 'prompt', 'ai developer'],
    sections: [
      {
        slug: 'foundations', title: 'Foundations', blurb: 'Plain programming first.',
        nodes: [
          n('python', 'Python', 'The language most AI tooling speaks first.', [['The Python tutorial', 'https://docs.python.org/3/tutorial/']], {
            skill: sk('Python', 'LANGUAGE'), xp: 20,
            options: [{ slug: 'python-ts', title: 'TypeScript', summary: 'Build AI features straight into web apps.', resources: [{ label: 'TypeScript handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html' }], skill: sk('TypeScript', 'LANGUAGE') }],
          }),
          n('apis', 'Calling APIs', 'HTTP, JSON, API keys and handling errors and rate limits.', [['MDN: HTTP', `${MDN}/Web/HTTP`]], { shared: 'http', skill: sk('REST APIs', 'TOOL') }),
          n('git', 'Git', 'Version your prompts and code together.', [['Pro Git book', 'https://git-scm.com/book/en/v2']], { skill: sk('Git', 'TOOL') }),
        ],
      },
      {
        slug: 'llms', title: 'Working with LLMs', blurb: 'What they are good at, and how to ask.',
        nodes: [
          n('how-llms', 'How LLMs work', 'Tokens, context windows, sampling and why models make things up.', [['Hugging Face LLM course', 'https://huggingface.co/learn/llm-course']], { skill: sk('LLMs', 'TOOL'), xp: 20 }),
          n('prompting', 'Prompt engineering', 'Clear instructions, examples and structure that make outputs reliable.', [['Anthropic: Prompt engineering', 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview']], { xp: 20 }),
          n('tools', 'Tool use and structured output', 'Let the model call your functions and return JSON you can trust.', [['Anthropic: Tool use', 'https://docs.anthropic.com/en/docs/build-with-claude/tool-use']]),
        ],
      },
      {
        slug: 'retrieval', title: 'Retrieval (RAG)', blurb: 'Give the model your data.',
        nodes: [
          n('embeddings', 'Embeddings and vector search', 'Turn text into vectors and find what is similar.', [['Pinecone learning center', 'https://www.pinecone.io/learn/']], { skill: sk('Vector databases', 'DATABASE') }),
          n('rag', 'Build a RAG pipeline', 'Chunk, embed, retrieve and cite sources in answers.', [['Hugging Face: RAG', 'https://huggingface.co/learn/cookbook/en/rag_zephyr_langchain']], { xp: 25 }),
        ],
      },
      {
        slug: 'quality', title: 'Quality and safety', blurb: 'Demos are easy; reliable features are the job.',
        nodes: [
          n('evals', 'Evaluating outputs', 'Test sets, graders and catching regressions when prompts change.', [['Anthropic: Define success criteria', 'https://docs.anthropic.com/en/docs/test-and-evaluate/define-success']], { xp: 20 }),
          n('guardrails', 'Guardrails and prompt injection', 'Untrusted input, permissions and failing safely.', [['OWASP Top 10 for LLM apps', 'https://genai.owasp.org/llm-top-10/']]),
          n('cost', 'Latency and cost', 'Caching, smaller models and streaming.', []),
        ],
      },
      {
        slug: 'ship', title: 'Ship it', blurb: 'An AI feature people use.',
        nodes: [
          n('serve', 'Serve it behind an API', 'Wrap your pipeline in a small API with FastAPI.', [['FastAPI tutorial', 'https://fastapi.tiangolo.com/tutorial/']], { skill: sk('FastAPI', 'FRAMEWORK') }),
          n('agents', 'Agents', 'Loops where the model plans and uses tools, and when not to build one.', [['Anthropic: Building effective agents', 'https://www.anthropic.com/research/building-effective-agents']], { optional: true }),
          n('project', 'Build an AI feature end to end', 'A small product with retrieval, evals and a UI, deployed.', [], { xp: 30 }),
        ],
      },
    ],
  },
]
