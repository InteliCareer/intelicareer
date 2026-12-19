// Crossovers: studying several roadmaps together.
//   - BRIDGES: one project per pair of roadmaps that uses both, so the two
//     paths reinforce each other instead of running in parallel.
//   - COMBOS: pairings that make a recognisable junior profile, suggested
//     on the roadmaps page.

type Lang = 'en' | 'pt-BR'
interface Bridge { title: string; summary: string }

const key = (a: string, b: string) => [a, b].sort().join('+')

const B: [string, string, Record<Lang, Bridge>][] = [
  ['backend', 'cybersecurity', {
    en: { title: 'Secure your own API', summary: 'Take an API you built, attack it with the OWASP Top 10 and Burp Suite, then fix what you find and write it up.' },
    'pt-BR': { title: 'Proteja sua própria API', summary: 'Pegue uma API que você construiu, ataque com o OWASP Top 10 e o Burp Suite, corrija o que encontrar e escreva sobre isso.' },
  }],
  ['backend', 'blockchain', {
    en: { title: 'An API that indexes on-chain events', summary: 'Listen to a contract’s events, store them in a database and serve them through a fast REST API.' },
    'pt-BR': { title: 'Uma API que indexa eventos on-chain', summary: 'Escute os eventos de um contrato, guarde num banco e sirva por uma API REST rápida.' },
  }],
  ['blockchain', 'cybersecurity', {
    en: { title: 'Audit a smart contract', summary: 'Solve the Ethernaut levels, then review a small open-source contract and write findings like a real audit report.' },
    'pt-BR': { title: 'Audite um smart contract', summary: 'Resolva os níveis do Ethernaut, depois revise um contrato open source pequeno e escreva os achados como num relatório de auditoria.' },
  }],
  ['frontend', 'ux-ui', {
    en: { title: 'Design and build a component library', summary: 'Design five components in Figma with their states, then build them in code with the same tokens.' },
    'pt-BR': { title: 'Desenhe e construa uma biblioteca de componentes', summary: 'Desenhe cinco componentes no Figma com seus estados e depois construa em código com os mesmos tokens.' },
  }],
  ['blockchain', 'frontend', {
    en: { title: 'A wallet-connected web app', summary: 'A React app that connects a wallet, reads a contract and sends a transaction with clear loading and error states.' },
    'pt-BR': { title: 'Um app web conectado a carteira', summary: 'Um app React que conecta uma carteira, lê um contrato e envia uma transação com estados de carregamento e erro claros.' },
  }],
  ['ai-engineering', 'data-analyst', {
    en: { title: 'Ask your data in plain language', summary: 'An assistant that turns questions into SQL over a dataset you analysed, with the query shown for checking.' },
    'pt-BR': { title: 'Pergunte aos seus dados em linguagem natural', summary: 'Um assistente que transforma perguntas em SQL sobre um dataset que você analisou, mostrando a query para conferir.' },
  }],
  ['ai-engineering', 'data-ml', {
    en: { title: 'Prompting versus a trained model', summary: 'Solve one classification task with an LLM and with a scikit-learn model, and compare accuracy, cost and speed.' },
    'pt-BR': { title: 'Prompt versus modelo treinado', summary: 'Resolva uma tarefa de classificação com um LLM e com um modelo do scikit-learn, e compare acurácia, custo e velocidade.' },
  }],
  ['backend', 'devops', {
    en: { title: 'Ship your API like production', summary: 'Containerize your API, deploy it with Terraform and CI/CD, and add health checks, logs and an alert.' },
    'pt-BR': { title: 'Publique sua API como em produção', summary: 'Coloque sua API em container, publique com Terraform e CI/CD, e adicione health checks, logs e um alerta.' },
  }],
  ['devops', 'qa', {
    en: { title: 'Tests that gate every deploy', summary: 'A pipeline where unit, API and end-to-end tests must pass before anything reaches production.' },
    'pt-BR': { title: 'Testes que liberam cada deploy', summary: 'Um pipeline em que testes de unidade, de API e ponta a ponta precisam passar antes de qualquer coisa chegar em produção.' },
  }],
  ['frontend', 'qa', {
    en: { title: 'End-to-end tests for your own app', summary: 'Cover the main flows of a frontend you built with Playwright, and run them in CI.' },
    'pt-BR': { title: 'Testes ponta a ponta para seu próprio app', summary: 'Cubra os fluxos principais de um frontend que você construiu com Playwright e rode no CI.' },
  }],
  ['backend', 'qa', {
    en: { title: 'An API test suite', summary: 'Write contract and API tests for your backend or a public API, with test data and a CI report.' },
    'pt-BR': { title: 'Uma suíte de testes de API', summary: 'Escreva testes de contrato e de API para seu backend ou uma API pública, com dados de teste e relatório no CI.' },
  }],
  ['backend', 'mobile', {
    en: { title: 'A mobile app on your own API', summary: 'Build the API and the app that uses it, with login, offline support and push of real data.' },
    'pt-BR': { title: 'Um app mobile na sua própria API', summary: 'Construa a API e o app que a usa, com login, modo offline e dados reais.' },
  }],
  ['mobile', 'ux-ui', {
    en: { title: 'Design, test and build an app', summary: 'Research a small problem, prototype it in Figma, test with users, then build the app you designed.' },
    'pt-BR': { title: 'Desenhe, teste e construa um app', summary: 'Pesquise um problema pequeno, prototipe no Figma, teste com usuários e depois construa o app que desenhou.' },
  }],
  ['cybersecurity', 'devops', {
    en: { title: 'Harden a cloud deployment', summary: 'Scan your images, lock down IAM and secrets, and add security checks to the pipeline (DevSecOps).' },
    'pt-BR': { title: 'Blinde um deploy na nuvem', summary: 'Escaneie suas imagens, restrinja IAM e segredos, e coloque verificações de segurança no pipeline (DevSecOps).' },
  }],
  ['ai-engineering', 'backend', {
    en: { title: 'Add an AI feature to your API', summary: 'A summarise or search endpoint backed by an LLM, with caching, rate limits and an eval set.' },
    'pt-BR': { title: 'Adicione uma feature de IA na sua API', summary: 'Um endpoint de resumo ou busca usando um LLM, com cache, limites de uso e um conjunto de testes.' },
  }],
  ['ai-engineering', 'frontend', {
    en: { title: 'A chat interface with streaming', summary: 'A polished chat UI that streams answers, shows sources and handles errors gracefully.' },
    'pt-BR': { title: 'Uma interface de chat com streaming', summary: 'Uma interface de chat caprichada que mostra a resposta chegando, exibe as fontes e trata erros com cuidado.' },
  }],
  ['ai-engineering', 'cybersecurity', {
    en: { title: 'Red-team an LLM app', summary: 'Try prompt injection and data leaks on an AI assistant you built, then add guardrails and document them.' },
    'pt-BR': { title: 'Ataque um app de LLM', summary: 'Tente prompt injection e vazamento de dados num assistente de IA que você construiu, depois adicione proteções e documente.' },
  }],
  ['data-analyst', 'data-ml', {
    en: { title: 'From dashboard to prediction', summary: 'Start with a dashboard of what happened, then add a simple model that predicts what happens next.' },
    'pt-BR': { title: 'Do dashboard à previsão', summary: 'Comece com um dashboard do que aconteceu e depois adicione um modelo simples que prevê o que vem a seguir.' },
  }],
  ['backend', 'frontend', {
    en: { title: 'A full stack app', summary: 'One small product end to end: database, API, frontend, auth and a deploy.' },
    'pt-BR': { title: 'Um app full stack', summary: 'Um produto pequeno de ponta a ponta: banco, API, frontend, login e deploy.' },
  }],
  ['frontend', 'mobile', {
    en: { title: 'One product on web and phone', summary: 'The same feature in React and React Native, sharing types and API code.' },
    'pt-BR': { title: 'Um produto na web e no celular', summary: 'A mesma feature em React e React Native, compartilhando tipos e código de API.' },
  }],
]

export const BRIDGES = new Map(B.map(([a, b, v]) => [key(a, b), v]))

export function bridgeFor(a: string, b: string, lang: Lang, titles: [string, string]): Bridge {
  const found = BRIDGES.get(key(a, b))
  if (found) return found[lang]
  return lang === 'pt-BR'
    ? { title: `Um projeto de ${titles[0]} e ${titles[1]}`, summary: `Construa uma coisa pequena que use o que você aprendeu nos dois caminhos: ${titles[0]} e ${titles[1]}. Um projeto só, bem feito, conta mais que dois pela metade.` }
    : { title: `A ${titles[0]} × ${titles[1]} project`, summary: `Build one small thing that uses what you learned on both paths: ${titles[0]} and ${titles[1]}. One finished project beats two half-done ones.` }
}

export const BRIDGE_XP = 30

// Pairings that add up to a junior profile people hire for.
export const COMBOS: { paths: string[]; title: Record<Lang, string>; why: Record<Lang, string> }[] = [
  { paths: ['backend', 'cybersecurity'], title: { en: 'Application security', 'pt-BR': 'Segurança de aplicações' }, why: { en: 'Developers who understand attacks are rare and in demand.', 'pt-BR': 'Devs que entendem ataques são raros e procurados.' } },
  { paths: ['backend', 'blockchain'], title: { en: 'Web3 backend', 'pt-BR': 'Backend web3' }, why: { en: 'Most web3 products still need solid APIs and databases.', 'pt-BR': 'A maioria dos produtos web3 ainda precisa de APIs e bancos sólidos.' } },
  { paths: ['frontend', 'ux-ui'], title: { en: 'Design engineer', 'pt-BR': 'Design engineer' }, why: { en: 'Design and build: you close the gap between Figma and production.', 'pt-BR': 'Desenhar e construir: você fecha a distância entre o Figma e a produção.' } },
  { paths: ['qa', 'devops'], title: { en: 'Quality and delivery', 'pt-BR': 'Qualidade e entrega' }, why: { en: 'Automated tests plus pipelines: the core of shipping fast and safely.', 'pt-BR': 'Testes automatizados com pipelines: o centro de entregar rápido e com segurança.' } },
  { paths: ['data-analyst', 'ai-engineering'], title: { en: 'AI-savvy analyst', 'pt-BR': 'Analista com IA' }, why: { en: 'Analysis plus LLM tools: answers in hours instead of days.', 'pt-BR': 'Análise com ferramentas de LLM: respostas em horas em vez de dias.' } },
  { paths: ['backend', 'devops'], title: { en: 'Platform-minded backend', 'pt-BR': 'Backend com visão de plataforma' }, why: { en: 'You can build the service and run it in production.', 'pt-BR': 'Você constrói o serviço e sabe colocá-lo em produção.' } },
  { paths: ['cybersecurity', 'blockchain'], title: { en: 'Smart contract security', 'pt-BR': 'Segurança de smart contracts' }, why: { en: 'Auditing contracts is one of the most valued web3 skills.', 'pt-BR': 'Auditar contratos é uma das skills mais valorizadas em web3.' } },
  { paths: ['frontend', 'mobile'], title: { en: 'Cross-platform developer', 'pt-BR': 'Dev multiplataforma' }, why: { en: 'React on the web and React Native on phones share most of what you learn.', 'pt-BR': 'React na web e React Native no celular compartilham quase tudo que você aprende.' } },
]
