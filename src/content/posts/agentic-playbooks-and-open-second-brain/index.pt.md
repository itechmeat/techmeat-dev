---
title: "Memória muscular: memória compartilhada e playbooks para Claude Code, Codex e outros agentes"
description: "Open Second Brain é a memória compartilhada de todos os meus agentes, e Agentic Playbooks são as mãos deles: playbooks que seguem passo a passo e só dão um passo como feito depois de verificá-lo. Como as duas ferramentas são construídas, como funcionam juntas e onde não vão ajudar."
pubDate: 2026-11-29
locale: pt
tags: [agentic-playbooks, open-second-brain, agents, memory, workflows, claude-code]
ogImage: "/posters/og/posts/agentic-playbooks-and-open-second-brain.png"
prFileId: 9cab764d11fc6118f791c1661b7908293a06a78d0124ea716050b0d45e112005
---

Em junho eu [escrevi](/pt/posts/open-second-brain-stable-and-hermes-workflows/) que a próxima camada da minha Dark Factory seriam grafos de trabalho em vez de prompts longos - na época era o plugin Hermes Workflows. Já se passou quase meio ano. O modelo de grafo sobreviveu, mas se mudou para uma ferramenta separada, com motor próprio, já sem depender do Hermes: **[Agentic Playbooks](https://github.com/itechmeat/agentic-playbooks)**, ou APB, para abreviar. E o **[Open Second Brain](https://github.com/itechmeat/open-second-brain)**, que começou como memória para o meu Hermes, virou a memória compartilhada de todos os meus agentes em todas as minhas máquinas.

Ainda me considero desenvolvedor, embora precise admitir - escrevo código por conta própria cada vez menos, e todo mundo entende por quê. Recebi a programação com AI com entusiasmo desde o início e, já há uns dois anos, decidi que não fazia sentido resistir: os LLMs iam ficar mais inteligentes, e programar à mão ia deixar de ser eficiente. A programação com AI foi crescendo, o ferramental foi ganhando regras, depois skills, e os modelos de laboratórios diferentes foram melhorando, cada um na sua vez. Em algum momento percebi que faltava memória aos meus agentes, e o que havia no mercado não me agradava. Foi assim que surgiu o Open Second Brain. Por um motivo parecido, mais tarde surgiu o APB - automação da rotina, que hoje existe de sobra no meu trabalho.

Neste post falo das duas ferramentas de uma vez: **Open Second Brain é a memória dos agentes, Agentic Playbooks são as mãos dos agentes**. Adiantando: isso não serve para todo mundo. Muita gente já tem suas próprias ferramentas, abordagens e até convicções. Mas pode ser útil para alguém. Os dois projetos são de código aberto e não têm nenhum tipo de telemetria.

## Por que AGENTS.md e skills não me bastaram

Já digo de cara: sem AGENTS.md, skills e MCP não dá, e minhas ferramentas não os substituem. Os problemas começam quando há vários agentes, várias máquinas e uma rotina que se repete pela vigésima vez. Além disso, o seu próprio contexto também não é infinito: trabalhando em muitos projetos, você pode literalmente esquecer o que pediu ao agente ontem.

O Claude Code tem sua própria memória automática. Mas é a memória do Claude Code: o Codex no desktop e o Hermes na VPS não a enxergam - cada um tem a sua. Eu precisava escrever instruções parecidas de novo e de novo, e o Obsidian virou um lixão de prompts “por via das dúvidas”.

Uma skill é uma boa instrução, mas continua sendo exatamente isso, uma instrução, que o agente pode descumprir se achar que assim fica melhor. O agente pode cumpri-la pela metade e, na maior camaradagem, dizer “pronto”, e você só descobre quando vê o resultado com os próprios olhos. Uma skill sabe escolher um modelo e iniciar um subagente, mas só dentro do próprio agente. E eu trabalho há tempos com uma equipe: o código sério e crítico quem escreve é o Claude Code, o código mais simples fica com o GLM, quem revisa é o Codex, e os passos simples ficam com o DeepSeek. Essa equipe se sustentava em mim, como um despachante que passa tarefas de um agente para outro à mão.

Resumindo, eu gastava um tempo enorme não com desenvolvimento, mas em ser a memória e o capataz dos meus agentes. As duas ferramentas nasceram da vontade de tirar esse trabalho das minhas costas:

- **Memória** - minhas regras, decisões e correções. Ela muda todo dia em pedacinhos, e todos os agentes em todas as máquinas precisam enxergá-la.
- **Mãos** - a ordem do trabalho: quais passos, quem os executa e com o que o resultado é verificado.

## Open Second Brain: como uma correção vira regra

Como o Open Second Brain surgiu eu já [contei](/pt/posts/how-i-built-open-second-brain/), então aqui falo só de como ele funciona agora.

É um programa na sua máquina que se conecta aos agentes por meio de servidores MCP e hooks. Hoje os principais clientes são suportados: Claude Code, Codex, OpenCode, Hermes Agent, Grok Build, além de qualquer host MCP.

Se você prefere assistir a ler, aqui está um vídeo sobre o Open Second Brain:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/1H7dMwz87j8" title="Open Second Brain: memória compartilhada para Claude Code, Codex e todos os seus agentes" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

![O ciclo de memória do Open Second Brain: registrar, guardar, sonho uma vez por dia, entregar, ler e corrigir](./osb-loop.png)

Durante o trabalho, o agente registra o que vale a pena lembrar: um comentário meu, uma decisão, uma nota sobre um evento. Cada registro é assinado com o nome do agente. No armazenamento, os registros só são acrescentados: uma regra corrigida ou revogada é um novo registro, e o antigo fica no histórico até a compactação. Uma correção, por exemplo, é registrada assim:

```json
{
  "tool": "brain_feedback",
  "arguments": {
    "topic": "no-exclamation-marks-in-docs",
    "signal": "positive",
    "principle": "Use plain periods instead of exclamation marks in technical documentation.",
    "scope": "writing"
  }
}
```

Uma vez por dia roda uma passagem `dream`: ela junta correções repetidas em regras, aposenta as obsoletas e mantém os temas e um histórico semanal. Normalmente ela começa sozinha a partir da primeira sessão de agente do dia e recupera os dias perdidos. A exceção é uma máquina onde só há agentes sem hooks e nenhum servidor MCP, que são o que dispara o sonho: ali é preciso rodá-lo com `o2b dream run`.

No início de cada sessão, um hook entrega ao agente um resumo: regras confirmadas, o que foi aposentado, temas vivos e o contexto fixado da tarefa atual. Onde não há hooks, o agente pega a mesma coisa pela ferramenta MCP `brain_context`.

### Um comentário ainda não é regra

Logo no começo do desenvolvimento esbarrei numa crítica pertinente: se o agente memorizar algo errado, depois vai me tirar do sério fazendo errado de novo e de novo - afinal, ele “lembra como se faz”. Por isso uma regra tem um ciclo de vida:

- Uma regra nasce das observações só quando se juntam três sinais iguais sobre um mesmo tema dentro de uma janela de tempo (três é o valor padrão). Sinais opostos se anulam.
- Depois a regra fica em período de experiência. Ela só passa a confirmada quando um agente, em trabalho real, registra que a aplicou. Se nunca for aplicada, o período expira.
- Se houver pelo menos tantas violações quanto aplicações, a regra vai para a quarentena, e com mais uma violação é aposentada.
- Uma regra também é aposentada depois de 90 dias sem aplicação, ou manualmente.
- E se você disser ao agente diretamente “lembre disso”, ele pode gravar a regra já confirmada, pulando o limiar e o período de experiência.

![Como uma correção vira regra: sinais, regra nova em período de experiência, confirmada, quarentena, aposentada](./rule-life.png)

Em posts anteriores, descrevi a memória como simples arquivos Markdown num vault. Agora os registros ficam num armazenamento separado, e uma versão legível por humanos pode ir, por exemplo, para o Obsidian: lá aparece a representação deles em Markdown - o que os agentes sabem sobre mim, o histórico semanal, decisões, temas. Reescreveu ali a linha de uma regra - a sua redação vira a regra. Apagou - a regra é aposentada. A busca funciona por palavras-chave e, com embeddings, também por significado, e não só nos registros, mas também em sessões passadas.

Entre máquinas, a memória viaja pela sua própria ferramenta de sincronização; no meu caso, o Syncthing. O Open Second Brain em si não sincroniza nada com lugar nenhum, e isso é proposital. É assim que funcionam o meu notebook, o desktop, várias VPS e um Android.

### Alguns números

Mantenho essa memória desde maio. Ela tem mais de 10 mil sinais e mais de 260 regras confirmadas; uma delas os agentes aplicaram 83 vezes.

O projeto tem pouco mais de meio ano: mais de 200 releases, licença MIT. Em junho eu comemorava [71 estrelas](/pt/posts/open-second-brain-stable-and-hermes-workflows/), agora são mais de 600.

Mas aqui preciso confessar: há uns três meses deixei de participar do desenvolvimento do Open Second Brain. Ele seguiu de forma totalmente autônoma, e eu só olhava os PRs de vez em quando. Eu nem criava as tarefas: todo dia um agente revisava sozinho as novidades sobre “memória”, colocava tarefas no kanban, definia prioridades e pegava lotes de tarefas de um mesmo tema para desenvolver uma nova versão minor. E tudo isso era feito pelas “mãos” - ou seja, com o Agentic Playbooks.

![O Open Second Brain é desenvolvido com o APB: cinco playbooks da ideia ao release](./osb-pipeline.png)

## Agentic Playbooks: mãos que seguem passo a passo

Um playbook é um arquivo YAML com um grafo de passos (nós). Um passo pode ser uma tarefa para um agente, um script comum, uma condição, um playbook aninhado ou uma parada onde quem decide é você. Cada nó tem seu próprio perfil de agente: qual agente (CLI), qual modelo, uma lista de fallbacks para o caso de algum agente estar indisponível, suas próprias skills e seu próprio prompt.

Não é preciso escrever o YAML à mão. Você faz o trabalho uma vez junto com o agente e diz “salve isso como playbook” - daí em diante o agente o escreve sozinho pelas ferramentas MCP do APB. O APB também sabe percorrer o histórico das suas sessões do Claude Code e do Codex nessa máquina, encontrar o que você repete e sugerir um rascunho.

Sobre o APB também tem vídeo:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/3fRMROnS_Ws" title="Agentic Playbooks: o agente faz o trabalho do mesmo jeito toda vez e prova isso" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

Este é o playbook de revisão que vem incluído. É uma versão resumida: deixei duas das quatro ramificações e tirei os prompts e os parâmetros. O arquivo completo está no GitHub: [apb-code-review/playbook.yaml](https://github.com/itechmeat/agentic-playbooks/blob/main/bundled/playbooks/apb-code-review/playbook.yaml).

```yaml
schema: 2
id: apb-code-review
defaults:
  profile: apb-reviewer
  require_verdict: true
  max_retries: 1
  max_parallel: 4
effects: [fs_read]
nodes:
  - { id: start, type: start }
  - id: scope
    type: agent_task
    title: Fix the candidate and the packet
    protect: ["**"]
    outputs:
      fields: [candidate, files, summary, intent, checks]
  - id: review_security
    type: agent_task
    title: Review security
    read_only: true
    outputs:
      fields:
        - { name: role, type: enum, values: [security], required: true }
        - coverage
        - { name: findings, type: array, required: true }
  # review_correctness e review_tests são montados do mesmo jeito
  - id: native_checks
    type: agent_task
    title: Run the project's own checks
    protect: ["**"]
    outputs:
      fields: [results, fresh]
  - id: report
    type: finish
    outcome: success
edges:
  - { from: start, to: scope }
  - { from: scope, to: review_security }
  - { from: scope, to: native_checks }
  - { from: review_security, to: report, join: all }
  - { from: native_checks, to: report, join: all }
```

![O playbook apb-code-review: fixar o candidato, quatro ramificações paralelas de revisões e verificações, um relatório comum](./review-graph.png)

Normalmente eu só escrevo para o agente “revise o PR tal”, e ele mesmo encontra o playbook certo via MCP.

### “Pronto” é quando as verificações passaram

O APB só dá um passo como feito quando passam as verificações indicadas no playbook, e não porque o agente disse. O quanto essa garantia é forte depende das próprias verificações.

No exemplo acima, o revisor tem os campos obrigatórios `role` e `findings`: se não os entregar, o passo não conta. Mas isso verifica a forma da resposta, não a qualidade da revisão: uma lista vazia de achados também passa. Por isso uma execução bem-sucedida desse playbook significa “a revisão foi feita e o relatório foi montado”, e não “pode fazer merge”, e a descrição dele diz isso com todas as letras. Uma verificação mais forte pode ser um script: testes, um linter, qualquer coisa com código de saída.

![O que acontece com um passo: o agente faz o passo, verificações, o passo conta ou é repetido, e quando as tentativas acabam - a execução é interrompida](./step-life.png)

### Perfis e fallbacks

Para nós diferentes dá para definir perfis de executor diferentes: agente, modelo e fallbacks. Aqui está um perfil real de desenvolvedor do meu projeto:

```yaml
name: osb-developer
executor:
  agent: claude
  model: claude-opus-5-5
  fallbacks:
    - agent: zcode
      model: GLM-5.3-Flash@high
    - agent: opencode
      model: zhipuai-coding-plan/glm-5.3-flash
environment: full
```

Acabou a cota do Claude - o GLM assume o passo. Acabou tudo - a execução entra em pausa e depois verifica sozinha se a cota voltou. Funciona com as assinaturas que você já tem, ou via API.

### A execução sobrevive a falhas

- Depois de uma queda, de uma cota esgotada ou de uma reinicialização, `apb resume` continua a execução a partir do passo onde ela parou. Passos concluídos não rodam de novo.
- Um e-mail ou uma notificação push por um conector marcado como “enviar uma vez” não sai uma segunda vez. E se o APB não consegue saber se saiu ou não, ele pergunta a você em vez de enviar de novo.
- Um passo `human_review` pausa a execução e espera a sua decisão no chat com o agente, no terminal ou no dashboard.
- Antes de rodar, dá para ver um custo estimado com base em execuções anteriores do mesmo playbook.

### Os playbooks se consertam sozinhos

Os playbooks foram construídos desde o início com self-improvement em mente e sabem melhorar ao longo do trabalho: um agente supervisor pode acompanhar a execução. Quando um passo esbarra num problema, o supervisor pode não só reiniciá-lo ou passá-lo para outro perfil, mas também corrigir o próprio playbook - ali mesmo na execução atual ou para as próximas.

Uma correção para as próximas execuções vira candidata: a execução seguinte já roda na versão nova. Deu certo - ela vira a principal. Falhou - o APB volta para a anterior.

### Não é só código

Usei o APB principalmente para desenvolvimento, mas ele não se limita a esses casos: tudo o que dá para automatizar com agentes dá para montar num playbook.

Há pouco tempo, sentado num aeroporto, descobri que meu filho tinha entrado na universidade e que era preciso encontrar um apartamento para ele. Tempo havia. Em uma hora, pelo celular e com internet ruim, pedi ao Claude Code que escrevesse um playbook com um parser dos três principais sites de imóveis daquela cidade. A cada cinco minutos ele procurava novas ofertas com os filtros de que a gente precisava, e tudo chegava num canal do Telegram por um bot, num formato prático, incluindo o tempo de trajeto de transporte público até a universidade.

O APB suporta conectores (alguns vêm incluídos, mas dá para escrever os seus) e trabalha com MCP. Então pode ser trabalho com clientes e CRM, uma verificação diária de mudanças na legislação no contexto de uma empresa, ou qualquer outra coisa.

## Como funcionam juntos

O APB roda os mesmos Claude Code e Codex que você usa. Se o Open Second Brain estiver conectado ao agente, um nó do playbook pode receber o mesmo resumo de regras que uma sessão normal e registrar uma correção do mesmo jeito.

O Open Second Brain lembra de você e dos seus projetos para todos os agentes. O APB lembra como se faz um trabalho específico.

![Agentic Playbooks e Open Second Brain se encontram no agente: um passo do playbook recebe o resumo das regras no início e grava uma correção na memória](./together.png)

## Onde isso não ajuda

Já digo de antemão o que essas ferramentas não sabem fazer e para quem elas provavelmente não servem:

- **Um playbook raramente sai certo de primeira.** As primeiras execuções costumam mostrar que um passo não foi descrito do jeito que você planejou, e ele precisa ser ajustado. Mas o agente normalmente dá conta disso numa boa.
- **As verificações pegam erros, mas os agentes continuam errando.** Se a verificação é fraca, “pronto” volta a significar “foi o que o agente disse”.
- **A memória também pode guardar a coisa errada.** O limiar, o período de experiência e a edição manual reduzem esse risco, mas não o eliminam.
- **Isso não economiza tokens.** Três revisores custam mais que um. O que se economiza é a sua atenção.
- **Plataformas.** O APB roda nativamente no macOS e no Linux, no Windows - via WSL2, e o sandbox para os passos só existe no Linux.
- **Se você tem um agente numa máquina só** e AGENTS.md e skills bastam - não complique. E para uma tarefa pontual um playbook também não é necessário: ele se paga na rotina.

## E quanto à segurança

As duas ferramentas rodam no seu computador ou, por exemplo, numa VPS, sem contas e sem serviços em nuvem. Nenhuma delas tem telemetria - elas não enviam estatísticas de uso para lugar nenhum.

A única coisa que pode sair é um relatório de erro do próprio APB. Se você concordou com o feedback (`apb init` pergunta isso uma vez), o agente que acompanha a execução abre uma [issue no GitHub](https://github.com/itechmeat/agentic-playbooks/issues) pela sua conta, sem segredos e sem os seus prompts.

Os registros do Open Second Brain ficam com você. Mas o agente recebe o resumo das regras junto com o resto do contexto e, se ele roda num modelo na nuvem, esse resumo vai para o provedor. Por isso a regra geral: melhor não gravar segredos na memória.

Playbooks podem ser compartilhados. Os agentes e scripts dos playbooks rodam com as suas permissões, então vale ler um playbook alheio antes de rodar, como se lê código alheio. Por padrão, trabalho pago via API só começa com o seu consentimento, e passos que precisam de isolamento rodam no Linux dentro de um sandbox, se você quiser até sem rede.

## Como experimentar

Os dois projetos estão no GitHub, e nos READMEs há instruções de instalação curtas e detalhadas:

- Open Second Brain: [github.com/itechmeat/open-second-brain](https://github.com/itechmeat/open-second-brain) (MIT)
- Agentic Playbooks: [github.com/itechmeat/agentic-playbooks](https://github.com/itechmeat/agentic-playbooks) (Apache 2.0)

Mas é mais fácil deixar a instalação com o agente. Este prompt instala as duas ferramentas:

```text
Instale nesta máquina duas ferramentas, uma depois da outra.
1. Open Second Brain, memória compartilhada para agentes. Siga o procedimento "Agent setup" de https://raw.githubusercontent.com/itechmeat/open-second-brain/main/llms.txt
2. Quando a memória estiver funcionando, Agentic Playbooks (APB) para este projeto. Siga o procedimento de instalação de https://raw.githubusercontent.com/itechmeat/agentic-playbooks/main/llms.txt
3. Faça com que os agentes nas execuções do APB também vejam a memória: nos perfis do APB que precisarem dela, defina environment: full.
```

## No fim das contas

A principal conclusão para mim: “o agente esqueceu” e “o agente não fez tudo” são dois problemas diferentes, e um AGENTS.md sozinho não resolve os dois. Separei os dois em memória e mãos, e ao longo desses meses as duas ferramentas viraram algo que eu nem percebo enquanto funcionam.

Vou gostar de receber bug reports e críticas - as issues estão abertas nos dois repositórios. E tenho curiosidade de saber como você resolve esse tipo de problema: quem leva o contexto entre agentes diferentes e como, e quem verifica se o trabalho repetitivo foi feito por inteiro. Se você tem uma abordagem própria ou uma ferramenta parecida, me conte no [X](https://x.com/techmeat).
