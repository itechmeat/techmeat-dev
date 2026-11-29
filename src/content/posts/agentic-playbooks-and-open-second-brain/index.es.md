---
title: "Memoria muscular: memoria compartida y playbooks para Claude Code, Codex y otros agentes"
description: "Open Second Brain es la memoria compartida de todos mis agentes, y Agentic Playbooks son sus manos: playbooks que avanzan paso a paso y solo dan un paso por hecho después de comprobarlo. Cómo están hechas las dos herramientas, cómo funcionan juntas y dónde no ayudan."
pubDate: 2026-11-29
locale: es
tags: [agentic-playbooks, open-second-brain, agents, memory, workflows, claude-code]
ogImage: "/posters/og/posts/agentic-playbooks-and-open-second-brain.png"
prFileId: a82dccf835709fbf5ef9fbd42b7ab22f8e6bfdcfce0d746eb6935ec3be2bad25
---

En junio [escribí](/es/posts/open-second-brain-stable-and-hermes-workflows/) que la siguiente capa de mi Dark Factory serían grafos de trabajo en lugar de prompts largos - entonces era el plugin Hermes Workflows. Ha pasado casi medio año. El modelo de grafo sobrevivió, pero se mudó a una herramienta aparte con su propio motor, ya sin depender de Hermes: **[Agentic Playbooks](https://github.com/itechmeat/agentic-playbooks)**, o APB para abreviar. Y **[Open Second Brain](https://github.com/itechmeat/open-second-brain)**, que empezó como memoria para mi Hermes, se convirtió en la memoria compartida de todos mis agentes en todas mis máquinas.

Todavía me considero desarrollador, aunque tengo que admitirlo - cada vez escribo menos código por mi cuenta, y todos entienden por qué. Recibí la programación con AI con entusiasmo desde el principio, y ya hace un par de años decidí que no tenía sentido resistirse: los LLM se volverían más listos y programar a mano dejaría de ser eficiente. La programación con AI fue a más, las herramientas se fueron llenando de reglas, luego de skills, y los modelos de distintos laboratorios iban mejorando por turnos. En algún momento me di cuenta de que a mis agentes les faltaba memoria, y lo que había en el mercado no me gustaba. Así nació Open Second Brain. Por un motivo parecido llegó después APB - automatizar la rutina, de la que ahora hay bastante en mi trabajo.

Este post trata de las dos herramientas a la vez: **Open Second Brain es la memoria de los agentes, Agentic Playbooks son sus manos**. Adelanto algo: esto no le va a servir a todo el mundo. Mucha gente ya tiene sus propias herramientas, enfoques e incluso convicciones. Pero a alguien le puede resultar útil. Los dos proyectos son de código abierto y no tienen ningún tipo de telemetría.

## Por qué no me bastaron AGENTS.md y las skills

Lo digo de entrada: sin AGENTS.md, skills y MCP no se llega a ningún lado, y mis herramientas no los sustituyen. Los problemas empiezan cuando hay varios agentes, varias máquinas y una rutina que se repite por vigésima vez. Además, tu propio contexto tampoco es infinito: trabajando en muchos proyectos, literalmente puedes olvidar qué le pediste ayer al agente.

Claude Code tiene su propia memoria automática. Pero es la memoria de Claude Code: Codex en el PC de escritorio y Hermes en la VPS no la ven - cada uno tiene la suya. Tenía que escribir instrucciones parecidas una y otra vez, y Obsidian se convirtió en un vertedero de prompts “por si acaso”.

Una skill es una buena instrucción, pero sigue siendo eso, una instrucción, y el agente puede saltársela si cree que así saldrá mejor. Puede cumplirla a medias y, como buen colega, decirte “listo”, y tú te enteras solo cuando ves el resultado con tus propios ojos. Una skill sabe elegir un modelo y lanzar un subagente, pero dentro de su propio agente. Y yo hace tiempo que trabajo con un equipo: el código serio y crítico lo escribe Claude Code, el código más sencillo lo escribe GLM, Codex revisa y DeepSeek hace los pasos simples. Ese equipo se sostenía en mí, como un despachador que pasa a mano las tareas de un agente a otro.

En fin, gastaba muchísimo tiempo no en desarrollar, sino en ser la memoria y el capataz de mis agentes. Las dos herramientas nacieron de las ganas de quitarme ese trabajo de encima:

- **Memoria** - mis reglas, decisiones y correcciones. Cambia cada día en trocitos pequeños, y todos los agentes de todas las máquinas tienen que verla.
- **Manos** - el orden de trabajo: qué pasos hay, quién los hace y con qué se comprueba el resultado.

## Open Second Brain: cómo una corrección se convierte en regla

Cómo nació Open Second Brain ya lo [conté](/es/posts/how-i-built-open-second-brain/), así que aquí hablo solo de cómo funciona ahora.

Es un programa en tu máquina que se conecta a los agentes a través de servidores MCP y hooks. Hoy soporta los clientes principales: Claude Code, Codex, OpenCode, Hermes Agent, Grok Build, y además cualquier host MCP.

Si prefieres ver a leer, aquí tienes un video sobre Open Second Brain:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/1H7dMwz87j8" title="Open Second Brain: memoria compartida para Claude Code, Codex y todos tus agentes" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

![El ciclo de memoria de Open Second Brain: registrar, guardar, sueño una vez al día, entregar, leer y corregir](./osb-loop.png)

Mientras trabaja, el agente registra lo que vale la pena recordar: un comentario mío, una decisión, una nota sobre un evento. Cada registro va firmado con el nombre del agente. Al almacén solo se le añaden registros: una regla corregida o anulada es un registro nuevo, y el anterior se queda en el historial hasta la compactación. Una corrección, por ejemplo, se registra así:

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

Una vez al día se ejecuta una pasada `dream`: agrupa las correcciones repetidas en reglas, jubila las obsoletas y lleva los temas y un historial semanal. Normalmente arranca sola desde la primera sesión de agente del día y recupera los días que se saltó. La excepción es una máquina donde solo hay agentes sin hooks y no hay servidor MCP, que son los que disparan el sueño: ahí hay que lanzarlo con `o2b dream run`.

Al inicio de cada sesión, un hook le da al agente un resumen: reglas confirmadas, lo que se jubiló, temas vivos y el contexto fijado de la tarea actual. Donde no hay hooks, el agente obtiene lo mismo con la herramienta MCP `brain_context`.

### Un comentario todavía no es una regla

Ya al principio del desarrollo me topé con una crítica justa: si el agente recuerda algo mal, después me va a sacar de quicio haciéndolo mal una y otra vez - al fin y al cabo, “recuerda cómo se hace”. Por eso una regla tiene un ciclo de vida:

- Una regla nace de las observaciones solo cuando se juntan tres señales iguales sobre un mismo tema dentro de una ventana de tiempo (tres es el valor por defecto). Las señales opuestas se anulan entre sí.
- Después la regla pasa un período de prueba. Solo queda confirmada cuando un agente, en trabajo real, marca que la aplicó. Si nunca se aplica, el período vence.
- Si hay al menos tantos incumplimientos como aplicaciones, la regla entra en cuarentena, y con un incumplimiento más se jubila.
- También se jubila tras 90 días sin aplicarse, o a mano.
- Y si le dices al agente directamente “recuerda esto”, puede guardar la regla ya confirmada, saltándose el umbral y el período de prueba.

![Cómo una corrección se convierte en regla: señales, regla nueva en período de prueba, confirmada, cuarentena, jubilada](./rule-life.png)

En posts anteriores describí la memoria como simples archivos Markdown en un vault. Ahora los registros viven en un almacén aparte, y una versión legible para humanos se puede poner, por ejemplo, en Obsidian: ahí se muestra su representación en Markdown - qué saben los agentes de mí, el historial semanal, las decisiones, los temas. Reescribes ahí la línea de una regla - tu redacción pasa a ser la regla. La borras - la regla se jubila. La búsqueda funciona por palabras clave y, con embeddings, también por significado, y no solo sobre los registros, sino también sobre sesiones pasadas.

Entre máquinas, la memoria viaja con tu propia herramienta de sincronización; en mi caso, Syncthing. Open Second Brain en sí no sincroniza nada con ningún sitio, y es a propósito. Así funcionan mi portátil, mi PC de escritorio, varias VPS y un Android.

### Algunos números

Llevo esta memoria desde mayo. Tiene más de 10 mil señales y más de 260 reglas confirmadas; una de ellas, los agentes la aplicaron 83 veces.

El proyecto tiene poco más de medio año: más de 200 releases, licencia MIT. En junio me alegraba por [71 estrellas](/es/posts/open-second-brain-stable-and-hermes-workflows/), y ahora pasan de 600.

Pero aquí tengo que confesar algo: hace unos tres meses que dejé de participar en el desarrollo de Open Second Brain. Avanzó de forma totalmente autónoma, y yo solo revisaba los PR de vez en cuando. Ni siquiera ponía las tareas: cada día un agente repasaba por su cuenta las novedades sobre “memoria”, creaba tareas en el kanban, fijaba prioridades y tomaba lotes de tareas de un mismo tema para desarrollar una nueva versión menor. Y todo eso se hacía con las “manos” - es decir, con Agentic Playbooks.

![Open Second Brain se desarrolla con APB: cinco playbooks de la idea al release](./osb-pipeline.png)

## Agentic Playbooks: manos que avanzan paso a paso

Un playbook es un archivo YAML con un grafo de pasos (nodos). Un paso puede ser una tarea para un agente, un script normal, una condición, un playbook anidado o una parada donde decides tú. Cada nodo tiene su propio perfil de agente: qué agente (CLI), qué modelo, una lista de fallbacks por si algún agente no está disponible, sus propias skills y su propio prompt.

No hace falta escribir el YAML a mano. Haces el trabajo una vez junto con el agente y le dices “guarda esto como playbook” - a partir de ahí el agente lo escribe solo con las herramientas MCP de APB. Además, APB sabe repasar el historial de tus sesiones de Claude Code y Codex en esa máquina, encontrar lo que repites y proponer un borrador.

Sobre APB también hay un video:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/3fRMROnS_Ws" title="Agentic Playbooks: el agente hace el trabajo igual cada vez y lo demuestra" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

Este es el playbook de revisión que viene incluido. Es una versión recortada: dejé dos ramas de cuatro y quité los prompts y los parámetros. El archivo completo está en GitHub: [apb-code-review/playbook.yaml](https://github.com/itechmeat/agentic-playbooks/blob/main/bundled/playbooks/apb-code-review/playbook.yaml).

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
  # review_correctness y review_tests están hechos igual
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

![El playbook apb-code-review: fijar el candidato, cuatro ramas paralelas de revisiones y comprobaciones, un informe común](./review-graph.png)

Normalmente solo le escribo al agente “revisa tal PR”, y el agente encuentra por su cuenta el playbook adecuado a través de MCP.

### “Listo” es cuando pasaron las comprobaciones

APB solo da un paso por hecho cuando pasan las comprobaciones indicadas en el playbook, no porque el agente lo diga. Hasta qué punto esa garantía es sólida depende de las propias comprobaciones.

En el ejemplo de arriba, el revisor tiene los campos obligatorios `role` y `findings`: si no los devuelve, el paso no cuenta. Pero eso comprueba la forma de la respuesta, no la calidad de la revisión: una lista vacía de hallazgos también pasa. Por eso una ejecución exitosa de este playbook significa “la revisión se hizo y el informe está armado”, no “se puede hacer merge”, y así lo dice claramente su descripción. Una comprobación más fuerte puede ser un script: tests, un linter, cualquier cosa con código de salida.

![Qué le pasa a un paso: el agente hace el paso, comprobaciones, el paso cuenta o se repite, y cuando se acaban los intentos - la ejecución se detiene](./step-life.png)

### Perfiles y fallbacks

A distintos nodos se les pueden asignar distintos perfiles de ejecutor: agente, modelo y fallbacks. Este es un perfil real de desarrollador de mi proyecto:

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

Si a Claude se le acaba la cuota, el paso lo toma GLM. Si se acaba todo, la ejecución se pausa y más tarde comprueba sola si la cuota volvió. Funciona con las suscripciones que ya tienes, o por API.

### La ejecución sobrevive a los fallos

- Tras una caída, una cuota agotada o un reinicio, `apb resume` retoma la ejecución desde el paso donde se detuvo. Los pasos terminados no se vuelven a ejecutar.
- Un correo o una notificación push a través de un conector marcado como “enviar una vez” no sale una segunda vez. Y si APB no puede saber si salió o no, te pregunta en lugar de enviarlo otra vez.
- Un paso `human_review` pausa la ejecución y espera tu decisión en el chat con el agente, en la terminal o en el dashboard.
- Antes de lanzarla puedes ver un costo aproximado según ejecuciones anteriores del mismo playbook.

### Los playbooks se arreglan solos

Los playbooks se diseñaron desde el principio para el self-improvement y saben mejorar sobre la marcha: un agente supervisor puede vigilar la ejecución. Cuando un paso choca con un problema, el supervisor no solo puede relanzarlo o pasárselo a otro perfil, sino también corregir el propio playbook - en la misma ejecución o para las siguientes.

Una corrección para las siguientes ejecuciones se convierte en candidata: la próxima ejecución ya usa la versión nueva. Si sale bien, pasa a ser la principal. Si falla, APB vuelve a la anterior.

### No solo para código

Usé APB sobre todo para desarrollo, pero no se limita a esos casos: todo lo que se puede automatizar con agentes se puede montar en un playbook.

Hace poco, sentado en un aeropuerto, me enteré de que mi hijo había entrado en la universidad y había que encontrarle un apartamento. Tenía tiempo. En una hora, desde el teléfono y con mala conexión, le pedí a Claude Code que escribiera un playbook con un parser de los tres principales portales inmobiliarios de esa ciudad. Cada cinco minutos buscaba ofertas nuevas con los filtros que necesitábamos, y todo llegaba a un canal de Telegram a través de un bot en un formato cómodo, incluido el tiempo de viaje en transporte público hasta la universidad.

APB soporta conectores (algunos vienen incluidos, pero puedes escribir los tuyos) y trabaja con MCP. Así que puede ser trabajo con clientes y un CRM, una revisión diaria de cambios en las leyes que afectan a una empresa, o cualquier otra cosa.

## Cómo funcionan juntos

APB lanza los mismos Claude Code y Codex que usas tú. Si el agente tiene conectado Open Second Brain, un nodo del playbook puede recibir el mismo resumen de reglas que una sesión normal y registrar una corrección de la misma manera.

Open Second Brain recuerda lo tuyo y lo de tus proyectos para todos los agentes. APB recuerda cómo se hace un trabajo concreto.

![Agentic Playbooks y Open Second Brain se encuentran en el agente: un paso del playbook recibe el resumen de reglas al empezar y escribe una corrección en la memoria](./together.png)

## Dónde no ayuda

Digo de entrada qué no saben hacer estas herramientas y a quién probablemente no le hacen falta:

- **Un playbook rara vez sale bien a la primera.** Las primeras ejecuciones suelen mostrar que un paso no está descrito como lo planeabas, y hay que corregirlo. Pero el agente normalmente se encarga de eso sin problemas.
- **Las comprobaciones atrapan errores, pero los agentes siguen equivocándose.** Si la comprobación es débil, “listo” vuelve a significar “lo dijo el agente”.
- **La memoria también puede recordar lo que no es.** El umbral, el período de prueba y la edición a mano reducen ese riesgo, pero no lo eliminan.
- **No ahorra tokens.** Tres revisores cuestan más que uno. Lo que se ahorra es tu atención.
- **Plataformas.** APB funciona de forma nativa en macOS y Linux, en Windows - a través de WSL2, y el sandbox para los pasos solo existe en Linux.
- **Si tienes un solo agente en una sola máquina** y te bastan AGENTS.md y las skills - no te compliques. Y para una tarea puntual tampoco hace falta un playbook: se amortiza en la rutina.

## Qué hay de la seguridad

Las dos herramientas funcionan en tu equipo o, por ejemplo, en una VPS, sin cuentas ni servicios en la nube. Ninguna de las dos tiene telemetría - no envían estadísticas de uso a ninguna parte.

Lo único que puede salir es un informe de error del propio APB. Si aceptaste dar feedback (`apb init` lo pregunta una sola vez), el agente que vigila la ejecución abrirá un [issue en GitHub](https://github.com/itechmeat/agentic-playbooks/issues) desde tu cuenta, sin secretos ni tus prompts.

Los registros de Open Second Brain se quedan contigo. Pero el agente recibe el resumen de reglas junto con el resto del contexto, y si funciona con un modelo en la nube, ese resumen va al proveedor. Así que la regla general es: mejor no escribir secretos en la memoria.

Los playbooks se pueden compartir. Los agentes y scripts de un playbook trabajan con tus permisos, así que conviene leer un playbook ajeno antes de lanzarlo, igual que el código ajeno. Por defecto, el trabajo de pago por API solo empieza con tu consentimiento, y los pasos que necesitan aislamiento se ejecutan en Linux dentro de un sandbox, incluso sin red si quieres.

## Cómo probarlo

Los dos proyectos están en GitHub, y en sus README hay instrucciones de instalación breves y detalladas:

- Open Second Brain: [github.com/itechmeat/open-second-brain](https://github.com/itechmeat/open-second-brain) (MIT)
- Agentic Playbooks: [github.com/itechmeat/agentic-playbooks](https://github.com/itechmeat/agentic-playbooks) (Apache 2.0)

Pero es más fácil dejarle la instalación al agente. Este prompt instala las dos herramientas:

```text
Instala en esta máquina dos herramientas, una después de la otra.
1. Open Second Brain, memoria compartida para agentes. Sigue el procedimiento "Agent setup" de https://raw.githubusercontent.com/itechmeat/open-second-brain/main/llms.txt
2. Cuando la memoria funcione, Agentic Playbooks (APB) para este proyecto. Sigue el procedimiento de instalación de https://raw.githubusercontent.com/itechmeat/agentic-playbooks/main/llms.txt
3. Haz que los agentes en las ejecuciones de APB también vean la memoria: en los perfiles de APB que la necesiten, pon environment: full.
```

## En resumen

La conclusión principal para mí: “el agente se olvidó” y “el agente no lo hizo todo” son dos problemas distintos, y un AGENTS.md por sí solo no los resuelve. Los separé en memoria y manos, y en estos meses las dos herramientas se convirtieron en algo que no noto mientras funcionan.

Me alegrará recibir reportes de bugs y críticas - los issues están abiertos en los dos repositorios. Y me interesa saber cómo resuelves tú este tipo de problemas: quién lleva el contexto entre distintos agentes y cómo, y quién comprueba que el trabajo repetitivo se hizo completo. Si tienes tu propio enfoque o una herramienta parecida, cuéntamelo en [X](https://x.com/techmeat).
