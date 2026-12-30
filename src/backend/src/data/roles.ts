// "What the job is like" for each career roadmap: what the role does, a
// realistic junior day, who you work with, titles to search for, signs it
// fits you, and a first project. Written for juniors and career switchers.
// No salaries or statistics: nothing here we cannot stand behind.

export interface RoleAbout {
  role: string
  day: { when: string; what: string }[]
  workWith: string[]
  titles: string[]
  fit: string[]
  firstProject: string
}

type Lang = 'en' | 'pt-BR'

export const ROLE_ABOUT: Record<string, Record<Lang, RoleAbout>> = {
  frontend: {
    en: {
      role: 'Frontend developers build the part of a product people see and click: pages, forms, buttons and the logic that makes them respond. You turn designs into working screens that are fast, accessible and look right on every device.',
      day: [
        { when: 'Morning', what: 'Stand-up with the team, then pick up a ticket: a new form on the settings page.' },
        { when: 'Late morning', what: 'Build the component from the Figma design and wire it to the API.' },
        { when: 'After lunch', what: 'Fix a layout bug that only happens on small phones.' },
        { when: 'Afternoon', what: 'Open a pull request, answer review comments, write a test for the edge case.' },
        { when: 'End of day', what: 'Quick check with the designer on how an empty state should look.' },
      ],
      workWith: ['Designers', 'Backend developers', 'Product managers', 'QA'],
      titles: ['Junior Frontend Developer', 'Frontend Engineer I', 'React Developer', 'Web Developer'],
      fit: ['You like seeing your work on screen right away', 'You notice when something looks a few pixels off', 'You enjoy thinking about how people use things'],
      firstProject: 'Rebuild a page of an app you use every day, responsive and accessible, and deploy it.',
    },
    'pt-BR': {
      role: 'Devs frontend constroem a parte do produto que as pessoas veem e clicam: páginas, formulários, botões e a lógica que faz tudo responder. Você transforma designs em telas que funcionam, rápidas, acessíveis e bonitas em qualquer aparelho.',
      day: [
        { when: 'Manhã', what: 'Daily com o time e depois pegar uma tarefa: um novo formulário na página de configurações.' },
        { when: 'Fim da manhã', what: 'Construir o componente a partir do design no Figma e ligar na API.' },
        { when: 'Depois do almoço', what: 'Corrigir um bug de layout que só acontece em celulares pequenos.' },
        { when: 'Tarde', what: 'Abrir um pull request, responder os comentários do review, escrever um teste para o caso de borda.' },
        { when: 'Fim do dia', what: 'Conversa rápida com quem cuida do design sobre como deve ficar uma tela vazia.' },
      ],
      workWith: ['Designers', 'Devs backend', 'Product managers', 'QA'],
      titles: ['Desenvolvedor(a) Frontend Júnior', 'Frontend Engineer I', 'Desenvolvedor(a) React', 'Desenvolvedor(a) Web'],
      fit: ['Você gosta de ver seu trabalho na tela na hora', 'Você percebe quando algo está alguns pixels fora', 'Você curte pensar em como as pessoas usam as coisas'],
      firstProject: 'Refaça uma página de um app que você usa todo dia, responsiva e acessível, e publique.',
    },
  },
  backend: {
    en: {
      role: 'Backend developers build what runs behind the screen: APIs, databases, business rules and the jobs that run in the background. Your users are often other developers calling your endpoints, and your goal is that data is right, safe and fast.',
      day: [
        { when: 'Morning', what: 'Stand-up, then read the logs: one endpoint got slow overnight.' },
        { when: 'Late morning', what: 'Add an index and a query fix, measure the difference.' },
        { when: 'After lunch', what: 'Build a new endpoint for the mobile team, with validation and tests.' },
        { when: 'Afternoon', what: 'Review a teammate’s pull request and pair on a tricky migration.' },
        { when: 'End of day', what: 'Update the API docs so the frontend can start using the endpoint.' },
      ],
      workWith: ['Frontend and mobile developers', 'DevOps', 'Product managers', 'Data teams'],
      titles: ['Junior Backend Developer', 'Backend Engineer I', 'Node.js Developer', 'Python Developer', 'Software Engineer'],
      fit: ['You like logic puzzles more than pixels', 'You care about things working correctly every time', 'You enjoy data and how systems fit together'],
      firstProject: 'A REST API with auth and a database, tested and deployed, with docs someone else can follow.',
    },
    'pt-BR': {
      role: 'Devs backend constroem o que roda por trás da tela: APIs, bancos de dados, regras de negócio e tarefas em segundo plano. Muitas vezes quem usa seu trabalho são outros devs chamando seus endpoints, e o objetivo é que os dados estejam certos, seguros e rápidos.',
      day: [
        { when: 'Manhã', what: 'Daily e depois olhar os logs: um endpoint ficou lento durante a noite.' },
        { when: 'Fim da manhã', what: 'Adicionar um índice, corrigir a query e medir a diferença.' },
        { when: 'Depois do almoço', what: 'Criar um endpoint novo para o time mobile, com validação e testes.' },
        { when: 'Tarde', what: 'Revisar o pull request de alguém do time e parear numa migration complicada.' },
        { when: 'Fim do dia', what: 'Atualizar a documentação da API para o frontend começar a usar.' },
      ],
      workWith: ['Devs frontend e mobile', 'DevOps', 'Product managers', 'Times de dados'],
      titles: ['Desenvolvedor(a) Backend Júnior', 'Backend Engineer I', 'Desenvolvedor(a) Node.js', 'Desenvolvedor(a) Python', 'Software Engineer'],
      fit: ['Você gosta mais de lógica do que de pixels', 'Você se importa com as coisas funcionando certo sempre', 'Você curte dados e como os sistemas se encaixam'],
      firstProject: 'Uma API REST com login e banco de dados, testada e publicada, com documentação que outra pessoa consiga seguir.',
    },
  },
  'data-ml': {
    en: {
      role: 'Data scientists and ML engineers use data to answer questions and build models that predict or classify. A lot of the job is getting data clean and trustworthy; the modelling is the smaller, fun part at the end.',
      day: [
        { when: 'Morning', what: 'Check the dashboard of a model in production: accuracy dipped last week.' },
        { when: 'Late morning', what: 'Dig into the data in a notebook and find a new kind of input the model never saw.' },
        { when: 'After lunch', what: 'Clean the data, retrain and compare against the old model.' },
        { when: 'Afternoon', what: 'Explain the results to the product team without jargon.' },
        { when: 'End of day', what: 'Move the notebook code into a tested script for the pipeline.' },
      ],
      workWith: ['Data engineers', 'Analysts', 'Product managers', 'Backend developers'],
      titles: ['Junior Data Scientist', 'Junior ML Engineer', 'Data Science Intern', 'ML Engineer I'],
      fit: ['You like maths and statistics', 'You are patient with messy data', 'You enjoy explaining what numbers mean'],
      firstProject: 'Pick a public dataset, ask one question, build a simple model and write up what you found and what it cannot tell you.',
    },
    'pt-BR': {
      role: 'Profissionais de ciência de dados e de ML usam dados para responder perguntas e criar modelos que preveem ou classificam. Boa parte do trabalho é deixar os dados limpos e confiáveis; a modelagem é a parte menor e divertida no fim.',
      day: [
        { when: 'Manhã', what: 'Olhar o painel de um modelo em produção: a acurácia caiu semana passada.' },
        { when: 'Fim da manhã', what: 'Investigar os dados num notebook e achar um tipo de entrada que o modelo nunca viu.' },
        { when: 'Depois do almoço', what: 'Limpar os dados, retreinar e comparar com o modelo antigo.' },
        { when: 'Tarde', what: 'Explicar os resultados para o time de produto sem jargão.' },
        { when: 'Fim do dia', what: 'Levar o código do notebook para um script testado no pipeline.' },
      ],
      workWith: ['Engenharia de dados', 'Analistas', 'Product managers', 'Devs backend'],
      titles: ['Cientista de Dados Júnior', 'Engenheiro(a) de ML Júnior', 'Estágio em Ciência de Dados', 'ML Engineer I'],
      fit: ['Você gosta de matemática e estatística', 'Você tem paciência com dados bagunçados', 'Você curte explicar o que os números significam'],
      firstProject: 'Escolha um dataset público, faça uma pergunta, crie um modelo simples e escreva o que descobriu e o que ele não consegue dizer.',
    },
  },
  qa: {
    en: {
      role: 'QA engineers make sure software works before users find out it does not. You design tests, explore the product to break it, and automate the checks so every change is tested in minutes. It is one of the most common ways into tech for career switchers.',
      day: [
        { when: 'Morning', what: 'Stand-up, then test a new checkout flow against its acceptance criteria.' },
        { when: 'Late morning', what: 'Find a bug with discount codes and write a clear report with steps and a video.' },
        { when: 'After lunch', what: 'Automate the checkout happy path in Playwright.' },
        { when: 'Afternoon', what: 'Investigate a flaky test in CI and fix the wait that causes it.' },
        { when: 'End of day', what: 'Join refinement and ask the questions nobody thought of yet.' },
      ],
      workWith: ['Developers', 'Product managers', 'Designers', 'Support teams'],
      titles: ['Junior QA Analyst', 'QA Engineer I', 'Test Automation Engineer', 'SDET', 'Software Tester'],
      fit: ['You naturally ask "what if…?"', 'You are detail-oriented and like finding problems', 'You enjoy both people and code'],
      firstProject: 'A public repo with UI and API tests for a demo shop, running in CI on every push.',
    },
    'pt-BR': {
      role: 'Profissionais de QA garantem que o software funciona antes que os usuários descubram que não funciona. Você desenha testes, explora o produto para quebrá-lo e automatiza as verificações para que cada mudança seja testada em minutos. É uma das portas de entrada mais comuns em tech para quem está migrando de carreira.',
      day: [
        { when: 'Manhã', what: 'Daily e depois testar um novo fluxo de checkout contra os critérios de aceite.' },
        { when: 'Fim da manhã', what: 'Achar um bug com cupons de desconto e escrever um relatório claro com passos e vídeo.' },
        { when: 'Depois do almoço', what: 'Automatizar o caminho feliz do checkout no Playwright.' },
        { when: 'Tarde', what: 'Investigar um teste instável no CI e corrigir a espera que causa o problema.' },
        { when: 'Fim do dia', what: 'Participar do refinamento e fazer as perguntas que ninguém pensou ainda.' },
      ],
      workWith: ['Devs', 'Product managers', 'Designers', 'Times de suporte'],
      titles: ['Analista de QA Júnior', 'QA Engineer I', 'Engenheiro(a) de Automação de Testes', 'SDET', 'Testador(a) de Software'],
      fit: ['Você naturalmente pergunta "e se…?"', 'Você é detalhista e gosta de achar problemas', 'Você curte tanto pessoas quanto código'],
      firstProject: 'Um repositório público com testes de interface e de API para uma loja de demonstração, rodando no CI a cada push.',
    },
  },
  devops: {
    en: {
      role: 'DevOps and cloud engineers build the road code travels on: pipelines that test and deploy it, the cloud infrastructure it runs on, and the monitoring that says when something is wrong. Junior roles often start in support or operations and grow from there.',
      day: [
        { when: 'Morning', what: 'Check alerts from the night and the deploy pipeline status.' },
        { when: 'Late morning', what: 'Write Terraform for a new staging database and open it for review.' },
        { when: 'After lunch', what: 'Help a developer whose Docker build fails only in CI.' },
        { when: 'Afternoon', what: 'Add a dashboard and an alert for a service that had no monitoring.' },
        { when: 'End of day', what: 'Document the fix in the runbook for whoever is on call next.' },
      ],
      workWith: ['Developers', 'Security', 'SRE and on-call teams', 'Engineering managers'],
      titles: ['Junior DevOps Engineer', 'Cloud Support Associate', 'Junior SRE', 'Platform Engineer I', 'Infrastructure Analyst'],
      fit: ['You like automating repetitive work', 'You stay calm when things break', 'You enjoy understanding how whole systems connect'],
      firstProject: 'Containerize an app, deploy it to the cloud with Terraform and a CI pipeline, and add a dashboard.',
    },
    'pt-BR': {
      role: 'Profissionais de DevOps e cloud constroem a estrada por onde o código passa: pipelines que testam e publicam, a infraestrutura na nuvem onde ele roda e o monitoramento que avisa quando algo dá errado. Vagas júnior muitas vezes começam em suporte ou operações e crescem a partir daí.',
      day: [
        { when: 'Manhã', what: 'Conferir os alertas da noite e o status do pipeline de deploy.' },
        { when: 'Fim da manhã', what: 'Escrever o Terraform de um novo banco de staging e abrir para revisão.' },
        { when: 'Depois do almoço', what: 'Ajudar alguém do time cujo build do Docker só falha no CI.' },
        { when: 'Tarde', what: 'Criar um painel e um alerta para um serviço que não tinha monitoramento.' },
        { when: 'Fim do dia', what: 'Documentar a correção no runbook para quem estiver de plantão.' },
      ],
      workWith: ['Devs', 'Segurança', 'Times de SRE e plantão', 'Gestores de engenharia'],
      titles: ['Engenheiro(a) DevOps Júnior', 'Cloud Support Associate', 'SRE Júnior', 'Platform Engineer I', 'Analista de Infraestrutura'],
      fit: ['Você gosta de automatizar trabalho repetitivo', 'Você mantém a calma quando algo quebra', 'Você curte entender como sistemas inteiros se conectam'],
      firstProject: 'Coloque um app em container, publique na nuvem com Terraform e um pipeline de CI, e crie um painel de monitoramento.',
    },
  },
  cybersecurity: {
    en: {
      role: 'Security professionals protect systems and data. Most juniors start on the defensive side, in a security operations centre (SOC): watching alerts, investigating what is real and escalating incidents. With experience you can move into pentesting, application security or cloud security.',
      day: [
        { when: 'Morning', what: 'Shift handover, then triage the alert queue: a login from an unusual country.' },
        { when: 'Late morning', what: 'Investigate in the SIEM: it was a VPN, close it with notes.' },
        { when: 'After lunch', what: 'A phishing email reported by staff: check the links, block the domain.' },
        { when: 'Afternoon', what: 'Tune a noisy detection rule that fires too often.' },
        { when: 'End of day', what: 'Write up the incident timeline for the weekly report.' },
      ],
      workWith: ['Other analysts', 'IT and DevOps', 'Developers', 'Compliance and legal'],
      titles: ['SOC Analyst I', 'Junior Security Analyst', 'Cybersecurity Analyst', 'Information Security Intern', 'Junior Pentester'],
      fit: ['You are curious how things can be broken', 'You like investigations and puzzles', 'You are careful and follow procedures'],
      firstProject: 'A home lab with a few VMs, a SIEM collecting their logs, and write-ups of attacks you detected.',
    },
    'pt-BR': {
      role: 'Profissionais de segurança protegem sistemas e dados. A maioria das pessoas júnior começa no lado defensivo, num centro de operações de segurança (SOC): acompanhando alertas, investigando o que é real e escalando incidentes. Com experiência dá para ir para pentest, segurança de aplicações ou segurança em nuvem.',
      day: [
        { when: 'Manhã', what: 'Passagem de turno e triagem da fila de alertas: um login de um país incomum.' },
        { when: 'Fim da manhã', what: 'Investigar no SIEM: era uma VPN, fechar com anotações.' },
        { when: 'Depois do almoço', what: 'Um email de phishing reportado: conferir os links e bloquear o domínio.' },
        { when: 'Tarde', what: 'Ajustar uma regra de detecção barulhenta que dispara demais.' },
        { when: 'Fim do dia', what: 'Escrever a linha do tempo do incidente para o relatório semanal.' },
      ],
      workWith: ['Outros analistas', 'TI e DevOps', 'Devs', 'Compliance e jurídico'],
      titles: ['Analista de SOC I', 'Analista de Segurança Júnior', 'Analista de Cibersegurança', 'Estágio em Segurança da Informação', 'Pentester Júnior'],
      fit: ['Você tem curiosidade de como as coisas podem ser quebradas', 'Você gosta de investigações e quebra-cabeças', 'Você tem cuidado com detalhes e segue procedimentos'],
      firstProject: 'Um home lab com algumas VMs, um SIEM coletando os logs delas e relatórios dos ataques que você detectou.',
    },
  },
  blockchain: {
    en: {
      role: 'Blockchain developers write smart contracts, programs that run on a blockchain and often hold real money, and the apps and services around them. Because bugs cannot easily be undone, the job is as much about testing and security as about writing code.',
      day: [
        { when: 'Morning', what: 'Stand-up with a small, often remote team spread across time zones.' },
        { when: 'Late morning', what: 'Write a Solidity function for a new feature and its tests in Foundry.' },
        { when: 'After lunch', what: 'Fuzz the function and fix an edge case with very large numbers.' },
        { when: 'Afternoon', what: 'Wire the contract into the web app and test on a testnet.' },
        { when: 'End of day', what: 'Answer questions from the community about how the feature works.' },
      ],
      workWith: ['Smart contract and frontend developers', 'Security auditors', 'Product and community teams'],
      titles: ['Junior Smart Contract Developer', 'Junior Blockchain Developer', 'Web3 Developer', 'Solidity Developer'],
      fit: ['You are very careful and like security', 'You are curious about finance and open systems', 'You are comfortable in small, fast-moving teams'],
      firstProject: 'A tested ERC-20 or NFT contract deployed to a testnet, with a small web page to interact with it.',
    },
    'pt-BR': {
      role: 'Devs blockchain escrevem smart contracts, programas que rodam numa blockchain e muitas vezes guardam dinheiro de verdade, e os apps e serviços em volta deles. Como bugs não podem ser desfeitos facilmente, o trabalho é tanto sobre testes e segurança quanto sobre escrever código.',
      day: [
        { when: 'Manhã', what: 'Daily com um time pequeno, muitas vezes remoto e em vários fusos.' },
        { when: 'Fim da manhã', what: 'Escrever uma função em Solidity para uma nova feature e os testes no Foundry.' },
        { when: 'Depois do almoço', what: 'Rodar fuzzing na função e corrigir um caso de borda com números muito grandes.' },
        { when: 'Tarde', what: 'Ligar o contrato no app web e testar numa testnet.' },
        { when: 'Fim do dia', what: 'Responder perguntas da comunidade sobre como a feature funciona.' },
      ],
      workWith: ['Devs de smart contracts e frontend', 'Auditores de segurança', 'Times de produto e comunidade'],
      titles: ['Desenvolvedor(a) de Smart Contracts Júnior', 'Desenvolvedor(a) Blockchain Júnior', 'Desenvolvedor(a) Web3', 'Desenvolvedor(a) Solidity'],
      fit: ['Você tem muito cuidado com detalhes e gosta de segurança', 'Você tem curiosidade sobre finanças e sistemas abertos', 'Você se sente bem em times pequenos e rápidos'],
      firstProject: 'Um contrato ERC-20 ou de NFT testado e publicado numa testnet, com uma pequena página web para interagir com ele.',
    },
  },
  mobile: {
    en: {
      role: 'Mobile developers build the apps on people’s phones. You work on screens, smooth navigation, offline behaviour and talking to APIs, and you ship releases through the App Store and Google Play.',
      day: [
        { when: 'Morning', what: 'Stand-up, then pick up a ticket: a new onboarding screen.' },
        { when: 'Late morning', what: 'Build it in React Native and test on an Android and an iPhone simulator.' },
        { when: 'After lunch', what: 'Fix a crash reported from an older Android version.' },
        { when: 'Afternoon', what: 'Review the designer’s prototype and flag a gesture that will be hard to build.' },
        { when: 'End of day', what: 'Prepare release notes and screenshots for the next store release.' },
      ],
      workWith: ['Designers', 'Backend developers', 'QA', 'Product managers'],
      titles: ['Junior Mobile Developer', 'Junior React Native Developer', 'Junior Android Developer', 'Junior iOS Developer', 'Flutter Developer'],
      fit: ['You love apps and notice what makes them feel smooth', 'You like both design and code', 'You enjoy shipping something people carry with them'],
      firstProject: 'A small app that solves one real problem, published to a store or at least as a downloadable build.',
    },
    'pt-BR': {
      role: 'Devs mobile constroem os apps que estão no celular das pessoas. Você trabalha com telas, navegação fluida, funcionamento offline e conversa com APIs, e publica versões na App Store e no Google Play.',
      day: [
        { when: 'Manhã', what: 'Daily e depois pegar uma tarefa: uma nova tela de boas-vindas.' },
        { when: 'Fim da manhã', what: 'Construir em React Native e testar num simulador Android e num iPhone.' },
        { when: 'Depois do almoço', what: 'Corrigir um crash relatado numa versão antiga do Android.' },
        { when: 'Tarde', what: 'Revisar o protótipo de design e apontar um gesto que vai ser difícil de construir.' },
        { when: 'Fim do dia', what: 'Preparar as notas e os prints da próxima versão na loja.' },
      ],
      workWith: ['Designers', 'Devs backend', 'QA', 'Product managers'],
      titles: ['Desenvolvedor(a) Mobile Júnior', 'Desenvolvedor(a) React Native Júnior', 'Desenvolvedor(a) Android Júnior', 'Desenvolvedor(a) iOS Júnior', 'Desenvolvedor(a) Flutter'],
      fit: ['Você ama apps e percebe o que os deixa fluidos', 'Você gosta de design e de código', 'Você curte criar algo que as pessoas levam no bolso'],
      firstProject: 'Um app pequeno que resolve um problema real, publicado numa loja ou pelo menos disponível para instalar.',
    },
  },
  'data-analyst': {
    en: {
      role: 'Data analysts answer business questions with data: which product sells, why customers leave, whether a campaign worked. You pull data with SQL, build dashboards and, most importantly, explain what the numbers mean so people can decide.',
      day: [
        { when: 'Morning', what: 'A manager asks why sign-ups dropped last week.' },
        { when: 'Late morning', what: 'Write SQL to break sign-ups down by channel and device.' },
        { when: 'After lunch', what: 'Find the drop is only on one mobile browser and check with the developers.' },
        { when: 'Afternoon', what: 'Update the weekly dashboard and add a chart for the new finding.' },
        { when: 'End of day', what: 'Send a short summary: what happened, how big, what to do next.' },
      ],
      workWith: ['Managers and product teams', 'Marketing and sales', 'Data engineers', 'Finance'],
      titles: ['Junior Data Analyst', 'Business Intelligence Analyst', 'Reporting Analyst', 'Marketing Analyst', 'Data Analyst I'],
      fit: ['You like spreadsheets more than you admit', 'You enjoy explaining things clearly', 'You are curious why numbers change'],
      firstProject: 'A dashboard on a public dataset with a one-page write-up of three findings and a recommendation.',
    },
    'pt-BR': {
      role: 'Analistas de dados respondem perguntas de negócio com dados: qual produto vende, por que clientes saem, se uma campanha funcionou. Você busca dados com SQL, monta dashboards e, principalmente, explica o que os números significam para as pessoas decidirem.',
      day: [
        { when: 'Manhã', what: 'Alguém da gestão pergunta por que os cadastros caíram semana passada.' },
        { when: 'Fim da manhã', what: 'Escrever SQL para quebrar os cadastros por canal e dispositivo.' },
        { when: 'Depois do almoço', what: 'Descobrir que a queda é só num navegador mobile e conferir com os devs.' },
        { when: 'Tarde', what: 'Atualizar o dashboard semanal e adicionar um gráfico com a descoberta.' },
        { when: 'Fim do dia', what: 'Mandar um resumo curto: o que aconteceu, o tamanho e o que fazer.' },
      ],
      workWith: ['Gestão e times de produto', 'Marketing e vendas', 'Engenharia de dados', 'Financeiro'],
      titles: ['Analista de Dados Júnior', 'Analista de BI', 'Analista de Relatórios', 'Analista de Marketing', 'Data Analyst I'],
      fit: ['Você gosta de planilhas mais do que admite', 'Você curte explicar as coisas com clareza', 'Você tem curiosidade de por que os números mudam'],
      firstProject: 'Um dashboard com um dataset público e uma página com três descobertas e uma recomendação.',
    },
  },
  'ux-ui': {
    en: {
      role: 'UX/UI designers decide how a product works and looks. UX is about understanding people and designing flows that make sense; UI is about the visual layer: layout, type, color and components. Junior designers spend a lot of time in Figma and in conversations with users and developers.',
      day: [
        { when: 'Morning', what: 'Stand-up, then review notes from yesterday’s user interviews.' },
        { when: 'Late morning', what: 'Sketch two options for a confusing checkout step.' },
        { when: 'After lunch', what: 'Build a clickable prototype in Figma using the design system.' },
        { when: 'Afternoon', what: 'Run a quick usability test with three people and note where they hesitate.' },
        { when: 'End of day', what: 'Hand off the chosen design to developers with every state and edge case.' },
      ],
      workWith: ['Product managers', 'Frontend and mobile developers', 'Researchers', 'Marketing'],
      titles: ['Junior UX Designer', 'Junior UI Designer', 'Junior Product Designer', 'UX/UI Designer'],
      fit: ['You notice when an app is confusing and want to fix it', 'You like both people and visuals', 'You are open to feedback on your work'],
      firstProject: 'A case study: redesign one flow of a real app, with research, options, a prototype and test results.',
    },
    'pt-BR': {
      role: 'Designers de UX/UI decidem como um produto funciona e como ele parece. UX é entender as pessoas e desenhar fluxos que fazem sentido; UI é a camada visual: layout, tipografia, cores e componentes. Designers júnior passam bastante tempo no Figma e conversando com usuários e devs.',
      day: [
        { when: 'Manhã', what: 'Daily e depois revisar as anotações das entrevistas com usuários de ontem.' },
        { when: 'Fim da manhã', what: 'Rascunhar duas opções para uma etapa confusa do checkout.' },
        { when: 'Depois do almoço', what: 'Montar um protótipo clicável no Figma usando o design system.' },
        { when: 'Tarde', what: 'Fazer um teste de usabilidade rápido com três pessoas e anotar onde elas hesitam.' },
        { when: 'Fim do dia', what: 'Passar o design escolhido para os devs com todos os estados e casos de borda.' },
      ],
      workWith: ['Product managers', 'Devs frontend e mobile', 'Pesquisadores', 'Marketing'],
      titles: ['Designer UX Júnior', 'Designer UI Júnior', 'Product Designer Júnior', 'Designer UX/UI'],
      fit: ['Você percebe quando um app é confuso e quer arrumar', 'Você gosta de pessoas e de visual', 'Você recebe bem feedback sobre seu trabalho'],
      firstProject: 'Um estudo de caso: redesenhe um fluxo de um app real, com pesquisa, opções, protótipo e resultados de teste.',
    },
  },
  'ai-engineering': {
    en: {
      role: 'AI engineers build product features on top of large language models: assistants, search over company documents, automatic summaries. You do not train models from scratch; you write prompts, connect data, call tools, and measure whether the outputs are good enough to ship.',
      day: [
        { when: 'Morning', what: 'Stand-up, then look at yesterday’s evaluation run: answers about refunds got worse.' },
        { when: 'Late morning', what: 'Find the retrieval step misses the new policy document; fix the chunking.' },
        { when: 'After lunch', what: 'Add a tool so the assistant can look up an order status.' },
        { when: 'Afternoon', what: 'Write ten new test cases for tricky questions and re-run the evals.' },
        { when: 'End of day', what: 'Check cost and latency dashboards before the release.' },
      ],
      workWith: ['Backend and frontend developers', 'Product managers', 'Data teams', 'Security'],
      titles: ['Junior AI Engineer', 'AI Developer', 'LLM Engineer', 'Applied AI Engineer', 'Software Engineer, AI'],
      fit: ['You already build things with AI tools for fun', 'You like experiments and measuring results', 'You are comfortable with things changing fast'],
      firstProject: 'An assistant that answers questions over a set of documents, with citations, an eval set and a simple UI.',
    },
    'pt-BR': {
      role: 'Profissionais de engenharia de IA constroem features de produto em cima de modelos de linguagem: assistentes, busca em documentos da empresa, resumos automáticos. Você não treina modelos do zero; escreve prompts, conecta dados, chama ferramentas e mede se as respostas estão boas o bastante para publicar.',
      day: [
        { when: 'Manhã', what: 'Daily e depois olhar a avaliação de ontem: as respostas sobre reembolso pioraram.' },
        { when: 'Fim da manhã', what: 'Descobrir que a busca não acha o documento da nova política e corrigir a divisão em trechos.' },
        { when: 'Depois do almoço', what: 'Adicionar uma ferramenta para o assistente consultar o status de um pedido.' },
        { when: 'Tarde', what: 'Escrever dez casos de teste novos para perguntas difíceis e rodar as avaliações de novo.' },
        { when: 'Fim do dia', what: 'Conferir os painéis de custo e latência antes de publicar.' },
      ],
      workWith: ['Devs backend e frontend', 'Product managers', 'Times de dados', 'Segurança'],
      titles: ['Engenheiro(a) de IA Júnior', 'Desenvolvedor(a) de IA', 'Engenheiro(a) de LLM', 'Applied AI Engineer', 'Software Engineer, IA'],
      fit: ['Você já constrói coisas com ferramentas de IA por diversão', 'Você gosta de experimentos e de medir resultados', 'Você lida bem com coisas mudando rápido'],
      firstProject: 'Um assistente que responde perguntas sobre um conjunto de documentos, com citações, um conjunto de testes e uma interface simples.',
    },
  },
}

export function roleAbout(slug: string) {
  return ROLE_ABOUT[slug] ?? null
}
