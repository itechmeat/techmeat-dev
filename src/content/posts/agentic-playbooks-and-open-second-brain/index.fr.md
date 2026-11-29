---
title: "Mémoire musculaire : mémoire partagée et playbooks pour Claude Code, Codex et autres agents"
description: "Open Second Brain est la mémoire partagée de tous mes agents, Agentic Playbooks en sont les mains : des playbooks qui avancent étape par étape et ne comptent une étape comme faite qu'après vérification. Comment les deux outils sont construits, comment ils fonctionnent ensemble et où ils ne vous aideront pas."
pubDate: 2026-11-29
locale: fr
tags: [agentic-playbooks, open-second-brain, agents, memory, workflows, claude-code]
ogImage: "/posters/og/posts/agentic-playbooks-and-open-second-brain.png"
prFileId: 36e1ad52291a11f37bb0b18bf94dd9d05bae63ead3f21cebe57692574a2d0993
---

En juin, j'ai [écrit](/fr/posts/open-second-brain-stable-and-hermes-workflows/) que la prochaine couche de ma Dark Factory serait faite de graphes de travail au lieu de longs prompts - à l'époque, c'était le plugin Hermes Workflows. Près de six mois ont passé. Le modèle de graphe a survécu, mais il a déménagé dans un outil à part, avec son propre moteur et sans plus aucun lien avec Hermes : **[Agentic Playbooks](https://github.com/itechmeat/agentic-playbooks)**, ou APB pour faire court. Et **[Open Second Brain](https://github.com/itechmeat/open-second-brain)**, qui a commencé comme mémoire pour mon Hermes, est devenu la mémoire commune de tous mes agents sur toutes mes machines.

Je me considère toujours comme développeur, même si je dois avouer - j'écris moi-même du code de moins en moins souvent, et tout le monde comprend pourquoi. Dès le départ, le codage avec l'IA m'a enthousiasmé, et il y a déjà quelques années j'ai décidé pour moi-même qu'il ne servait à rien de résister : les LLM allaient devenir plus intelligents, et coder à la main deviendrait inefficace. Le codage avec l'IA a pris de plus en plus de place, l'outillage s'est couvert de règles, puis de skills, et les modèles des différents labos sont devenus meilleurs à tour de rôle. À un moment, j'ai compris qu'il manquait de la mémoire à mes agents, et ce qui existait sur le marché ne me plaisait pas. C'est ainsi qu'est né Open Second Brain. Pour une raison semblable, APB est arrivé plus tard : automatiser la routine, et il y en a désormais beaucoup dans mon travail.

Ce billet parle des deux outils à la fois : **Open Second Brain est la mémoire des agents, Agentic Playbooks sont leurs mains**. Je vous le dis d'avance : cela ne conviendra pas à tout le monde. Beaucoup ont déjà leurs propres outils, leurs approches et même leurs convictions. Mais cela peut servir à quelqu'un. Les deux projets sont open source et sans aucune télémétrie.

## Pourquoi AGENTS.md et les skills ne m'ont pas suffi

Je le dis d'emblée : impossible de se passer d'AGENTS.md, des skills et de MCP, et mes outils ne les remplacent pas. Les problèmes commencent quand il y a plusieurs agents, plusieurs machines et une routine qui se répète pour la vingtième fois. En plus, votre propre contexte n'est pas infini non plus : quand on travaille sur beaucoup de projets, on peut littéralement oublier ce qu'on a demandé à un agent la veille.

Claude Code a sa propre mémoire automatique. Mais c'est la mémoire de Claude Code : Codex sur mon ordinateur fixe et Hermes sur le VPS ne la voient pas - chacun a la sienne. Je devais écrire encore et encore des instructions semblables, et Obsidian s'est transformé en décharge de prompts « au cas où ».

Un skill est une bonne instruction, mais ça reste justement une instruction, que l'agent peut enfreindre s'il estime que ce sera mieux autrement. L'agent peut la suivre à moitié et vous dire, en bon copain, « terminé », et vous ne l'apprendrez qu'en voyant vous-même le résultat. Un skill sait choisir un modèle et lancer un sous-agent, mais seulement dans les limites de son agent. Or je travaille depuis longtemps en équipe : le code sérieux et critique, c'est Claude Code qui l'écrit, le code plus simple, c'est GLM, la revue, c'est Codex, et les étapes simples, c'est DeepSeek. Toute cette équipe reposait sur moi, dans le rôle du répartiteur qui fait passer à la main les tâches d'un agent à l'autre.

Bref, je passais énormément de temps non pas à développer, mais à servir de mémoire et de surveillant à mes agents. Les deux outils sont nés de l'envie de me décharger de ce travail :

- **Mémoire** - mes règles, mes décisions et mes corrections. Elle change chaque jour par petits morceaux, et tous les agents sur toutes les machines doivent la voir.
- **Mains** - l'ordre du travail : quelles étapes, qui les exécute et avec quoi le résultat est vérifié.

## Open Second Brain : comment une correction devient une règle

J'ai déjà [raconté](/fr/posts/how-i-built-open-second-brain/) comment Open Second Brain est né, donc ici je parle seulement de la façon dont il fonctionne aujourd'hui.

C'est un programme sur votre machine, qui se connecte aux agents via des serveurs MCP et des hooks. Les principaux clients sont pris en charge aujourd'hui : Claude Code, Codex, OpenCode, Hermes Agent, Grok Build, plus n'importe quel hôte MCP.

Si vous préférez regarder plutôt que lire, voici une vidéo sur Open Second Brain :

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/1H7dMwz87j8" title="Open Second Brain : une mémoire partagée pour Claude Code, Codex et tous vos agents" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

![Le cycle de la mémoire Open Second Brain : enregistrer, stocker, rêver une fois par jour, livrer, lire et corriger](./osb-loop.png)

Pendant le travail, l'agent enregistre ce qui mérite d'être retenu : ma remarque, une décision, une note sur un événement. Chaque entrée est signée du nom de l'agent. Le stockage ne fait que s'enrichir : une règle corrigée ou annulée est une nouvelle entrée, et l'ancienne reste dans l'historique jusqu'à la compaction. Une correction, par exemple, s'enregistre ainsi :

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

Une fois par jour, un passage `dream` se lance : il rassemble les corrections répétées en règles, met à la retraite celles qui sont dépassées, tient à jour les sujets et l'historique de la semaine. En général, il démarre tout seul depuis la première session agentique de la journée et rattrape les jours manqués. L'exception, c'est une machine où il n'y a que des agents sans hooks et pas de serveur MCP - or ce sont eux qui déclenchent le passage : là, il faut le lancer avec la commande `o2b dream run`.

Au début de chaque session, un hook donne à l'agent un résumé : les règles confirmées, ce qui est parti à la retraite, les sujets actifs et le contexte épinglé de la tâche en cours. Là où il n'y a pas de hooks, l'agent obtient la même chose via l'outil MCP `brain_context`.

### Une remarque n'est pas encore une règle

Dès le début du développement, je me suis heurté à une critique justifiée : si l'agent retient quelque chose de travers, il finira par m'exaspérer en refaisant la même erreur encore et encore - puisqu'il « sait comment il faut faire ». C'est pourquoi une règle a un cycle de vie :

- Une règle ne naît des observations que lorsque trois signaux identiques sur un même sujet se sont accumulés dans une fenêtre de temps (trois est la valeur par défaut). Des signaux opposés s'annulent.
- Ensuite, la règle est en période d'essai. Elle ne devient confirmée que lorsqu'un agent a indiqué, dans un vrai travail, qu'il l'a appliquée. Si elle n'est jamais appliquée, la période d'essai expire.
- Si les violations sont au moins aussi nombreuses que les applications, la règle part en quarantaine, et après une violation de plus, à la retraite.
- Une règle part aussi à la retraite après 90 jours sans application, ou à la main.
- Et si vous dites directement à l'agent « retiens ça », il peut enregistrer la règle tout de suite comme confirmée, sans passer par le seuil ni par la période d'essai.

![Comment une correction devient une règle : signaux, nouvelle règle en période d'essai, confirmée, quarantaine, à la retraite](./rule-life.png)

Dans mes billets précédents, je décrivais la mémoire comme de simples fichiers Markdown dans un vault. Aujourd'hui, les entrées vivent dans un stockage séparé, et vous pouvez en mettre une version lisible par un humain, par exemple, dans Obsidian : on y voit leur représentation Markdown - ce que les agents savent de moi, l'historique de la semaine, les décisions, les sujets. Réécrivez là-bas la ligne d'une règle, et c'est votre formulation qui devient la règle. Supprimez-la, et la règle part à la retraite. La recherche fonctionne par mots-clés, et avec des embeddings aussi par le sens, et pas seulement dans les entrées, mais aussi dans les sessions passées.

Entre les machines, la mémoire voyage via votre propre outil de synchronisation, dans mon cas Syncthing. Open Second Brain lui-même ne synchronise rien nulle part, et c'est voulu. Chez moi, c'est ainsi que fonctionnent un portable, un fixe, plusieurs VPS et un Android.

### Quelques chiffres

Je tiens cette mémoire depuis mai. Elle contient plus de 10 000 signaux et plus de 260 règles confirmées, et les agents ont appliqué l'une d'elles 83 fois.

Le projet a un peu plus de six mois : plus de 200 releases, licence MIT. En juin, je me réjouissais de [71 étoiles](/fr/posts/open-second-brain-stable-and-hermes-workflows/), aujourd'hui il y en a plus de 600.

Mais là, je dois avouer quelque chose : il y a environ trois mois, j'ai cessé de participer au développement d'Open Second Brain. Il s'est fait de manière entièrement autonome, et je me contentais de parcourir les PR de temps en temps. Je ne créais même pas les tâches : chaque jour, un agent épluchait lui-même l'actualité autour de la « mémoire », créait des tâches sur le Kanban, fixait les priorités et prenait des lots de tâches sur un même thème pour développer une nouvelle version mineure. Et tout cela se faisait avec les « mains » - c'est-à-dire avec Agentic Playbooks.

![Open Second Brain est développé avec APB : cinq playbooks, de l'idée à la release](./osb-pipeline.png)

## Agentic Playbooks : des mains qui avancent étape par étape

Un playbook est un fichier YAML qui contient un graphe d'étapes (des nœuds). Une étape peut être une tâche pour un agent, un simple script, une condition, un playbook imbriqué ou un arrêt où c'est vous qui décidez. Chaque nœud a son propre profil d'agent : quel agent (CLI), quel modèle, une liste de fallbacks au cas où un agent serait indisponible, ses propres skills et son propre prompt.

Pas besoin d'écrire le YAML à la main. Vous faites le travail une fois avec l'agent et vous lui dites « enregistre ça comme playbook » - ensuite, l'agent l'écrit lui-même via les outils MCP d'APB. APB sait aussi parcourir l'historique de vos sessions Claude Code et Codex sur cette machine, repérer ce que vous répétez et proposer un brouillon.

Il y a aussi une vidéo sur APB :

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/3fRMROnS_Ws" title="Agentic Playbooks : l'agent fait le travail de la même façon à chaque fois, et le prouve" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

Voici le playbook de revue livré avec APB. C'est une version abrégée : j'ai gardé deux branches sur quatre et retiré les prompts et les paramètres. Le fichier complet est sur GitHub : [apb-code-review/playbook.yaml](https://github.com/itechmeat/agentic-playbooks/blob/main/bundled/playbooks/apb-code-review/playbook.yaml).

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
  # review_correctness et review_tests sont construits de la même façon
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

![Le playbook apb-code-review : figer le candidat, quatre branches parallèles de revues et de vérifications, un rapport commun](./review-graph.png)

En général, j'écris simplement à l'agent « fais la revue de telle PR », et l'agent trouve lui-même le playbook adapté via MCP.

### « Terminé », c'est quand les vérifications sont passées

APB ne compte une étape comme faite que lorsque les vérifications nommées dans le playbook sont passées, et non parce que l'agent l'a dit. La solidité de cette garantie dépend des vérifications elles-mêmes.

Dans l'exemple ci-dessus, le relecteur a les champs obligatoires `role` et `findings` : s'il ne les fournit pas, l'étape n'est pas validée. Mais c'est une vérification de la forme de la réponse, pas de la qualité de la revue : une liste de constats vide la passe aussi. C'est pourquoi un run réussi de ce playbook signifie « la revue a été faite et le rapport assemblé », et non « on peut merger », et c'est écrit noir sur blanc dans sa description. Une vérification plus solide peut être un script : des tests, un linter, n'importe quoi avec un code de retour.

![Ce qui arrive à une étape : l'agent fait l'étape, vérifications, étape validée ou nouvelle tentative, et quand les tentatives sont épuisées - le run est arrêté](./step-life.png)

### Profils et fallbacks

Pour différents nœuds, on peut définir différents profils d'exécutants : agent, modèle et fallbacks. Voici un vrai profil de développeur tiré de mon projet :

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

Si Claude n'a plus de quota, GLM reprend l'étape. Si tout est épuisé, le run se met en pause et vérifiera lui-même plus tard si le quota est revenu. Cela fonctionne avec les abonnements que vous avez déjà, ou via l'API.

### Un run survit aux pannes

- Après une panne, un quota épuisé ou un redémarrage, `apb resume` reprend le run à l'étape où il s'est arrêté. Les étapes terminées ne sont pas relancées.
- Un e-mail ou un push envoyé via un connecteur marqué « envoyer une seule fois » ne partira pas une deuxième fois. Et si APB ne peut pas savoir s'il est parti ou non, il vous pose la question au lieu de le renvoyer.
- L'étape `human_review` met le run en pause et attend votre décision dans le chat avec l'agent, dans le terminal ou dans le dashboard.
- Avant le lancement, on peut voir le coût approximatif d'après les runs précédents du même playbook.

### Les playbooks se réparent eux-mêmes

Les playbooks sont pensés dès le départ pour l'auto-amélioration et savent s'améliorer en cours de route : un agent superviseur peut surveiller un run. Quand une étape bute sur un problème, le superviseur peut non seulement la relancer ou la confier à un autre profil, mais aussi corriger le playbook lui-même - directement dans le run en cours ou pour les suivants.

Une correction pour les runs suivants devient une version candidate : le lancement suivant tourne déjà sur la nouvelle version. S'il réussit, elle devient la version principale. S'il échoue, APB revient à la précédente.

### Pas seulement pour le code

J'ai surtout utilisé APB pour le développement, mais il ne se limite pas à ce genre de cas : tout ce qu'on peut automatiser avec des agents peut être réalisé dans un playbook.

Récemment, assis dans un aéroport, j'ai appris que mon fils avait été admis à l'université, et il fallait lui trouver un appartement. J'avais le temps. En une heure, depuis mon téléphone et avec une mauvaise connexion, j'ai demandé à Claude Code d'écrire un playbook avec un scraper des trois principaux sites d'annonces immobilières de cette ville. Toutes les cinq minutes, il cherchait de nouvelles offres avec nos filtres, et tout arrivait dans un canal Telegram via un bot, sous une forme pratique, y compris le temps de trajet jusqu'à l'université en transports en commun.

APB prend en charge les connecteurs (certains sont fournis, mais on peut écrire les siens) et le travail avec MCP. Cela peut donc être le travail avec les clients et un CRM, la veille quotidienne des évolutions législatives qui concernent une entreprise, et n'importe quoi d'autre.

## Comment ils fonctionnent ensemble

APB lance les mêmes Claude Code et Codex que vous utilisez vous-même. Si Open Second Brain est branché à l'agent, un nœud de playbook peut recevoir le même résumé des règles qu'une session ordinaire, et enregistrer une correction de la même façon.

Open Second Brain se souvient de vous et de vos projets pour tous les agents. APB se souvient de la façon dont se fait un travail précis.

![Agentic Playbooks et Open Second Brain se rencontrent dans l'agent : une étape du playbook reçoit le résumé des règles au démarrage et écrit une correction dans la mémoire](./together.png)

## Là où ça n'aidera pas

Je préfère dire tout de suite ce que ces outils ne savent pas faire et qui n'en a probablement pas besoin :

- **Un playbook marche rarement du premier coup.** Les premiers runs montrent en général qu'une étape n'est pas décrite comme vous l'aviez prévu, et il faut la corriger. Mais l'agent s'en sort d'habitude sans problème.
- **Les vérifications attrapent les erreurs, mais les agents se trompent quand même.** Si la vérification est faible, « terminé » veut de nouveau dire « l'agent l'a dit ».
- **La mémoire aussi peut retenir la mauvaise chose.** Le seuil, la période d'essai et la correction à la main réduisent ce risque, mais ne le suppriment pas.
- **Ça n'économise pas de tokens.** Trois relecteurs coûtent plus cher qu'un seul. Ce qui est économisé, c'est votre attention.
- **Plateformes.** APB fonctionne nativement sur macOS et Linux, sur Windows - via WSL2, et le bac à sable pour les étapes n'existe que sur Linux.
- **Si vous avez un seul agent sur une seule machine** et qu'AGENTS.md et les skills vous suffisent - ne compliquez pas les choses. Et pour une tâche ponctuelle, un playbook n'est pas nécessaire non plus : il est rentable sur la routine.

## Côté sécurité

Les deux outils tournent sur votre ordinateur ou, par exemple, sur un VPS, sans comptes ni services cloud. Aucun des deux n'a de télémétrie - ils n'envoient de statistiques d'utilisation nulle part.

La seule chose qui peut partir, c'est un rapport d'erreur sur APB lui-même. Si vous avez accepté d'envoyer des retours (`apb init` pose la question une seule fois), l'agent qui surveille le run ouvrira une [issue sur GitHub](https://github.com/itechmeat/agentic-playbooks/issues) depuis votre compte, sans secrets et sans vos prompts.

Les entrées d'Open Second Brain sont stockées chez vous. Mais l'agent reçoit le résumé des règles avec le reste du contexte, et s'il tourne sur un modèle cloud, ce résumé part chez le fournisseur. D'où une règle générale : mieux vaut ne pas mettre de secrets dans la mémoire.

On peut partager des playbooks. Les agents et les scripts des playbooks travaillent avec vos droits, donc un playbook écrit par quelqu'un d'autre mérite d'être lu avant d'être lancé, comme le code de quelqu'un d'autre. Par défaut, le travail payant via API ne commence qu'avec votre accord, et les étapes qui ont besoin d'isolation sont lancées sur Linux dans un bac à sable, et même sans réseau si vous le souhaitez.

## Comment essayer

Les deux projets sont sur GitHub, et leurs README contiennent des instructions d'installation courtes et détaillées :

- Open Second Brain : [github.com/itechmeat/open-second-brain](https://github.com/itechmeat/open-second-brain) (MIT)
- Agentic Playbooks : [github.com/itechmeat/agentic-playbooks](https://github.com/itechmeat/agentic-playbooks) (Apache 2.0)

Mais le plus simple est de confier l'installation à l'agent. Ce prompt installe les deux outils :

```text
Installe sur cette machine deux outils, l'un après l'autre.
1. Open Second Brain, une mémoire partagée pour les agents. Suis la procédure "Agent setup" décrite dans https://raw.githubusercontent.com/itechmeat/open-second-brain/main/llms.txt
2. Une fois la mémoire opérationnelle, Agentic Playbooks (APB) pour ce projet. Suis la procédure d'installation décrite dans https://raw.githubusercontent.com/itechmeat/agentic-playbooks/main/llms.txt
3. Fais en sorte que les agents des runs APB voient aussi la mémoire : dans les profils APB qui en ont besoin, mets environment: full.
```

## Au final

Pour moi, la conclusion principale est la suivante : « l'agent a oublié » et « l'agent n'a pas tout fait » sont deux problèmes différents, et AGENTS.md seul ne peut pas les résoudre. Je les ai séparés en mémoire et en mains, et en ces quelques mois, les deux outils sont devenus quelque chose que je ne remarque pas tant qu'ils fonctionnent.

Je serai content de recevoir des rapports de bugs et des critiques - les issues sont ouvertes dans les deux dépôts. Et je suis curieux de savoir comment vous gérez ce genre de problèmes : qui transporte le contexte entre différents agents, et comment, et qui vérifie qu'un travail répétitif a été fait en entier. Si vous avez votre propre approche ou un outil similaire, parlez-m'en sur [X](https://x.com/techmeat).
