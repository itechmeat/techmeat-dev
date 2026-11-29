---
title: "Muskelgedächtnis: gemeinsames Memory und Playbooks für Claude Code, Codex und andere Agents"
description: "Open Second Brain ist das gemeinsame Memory für alle meine Agents, Agentic Playbooks sind ihre Hände: Playbooks, die Schritt für Schritt vorgehen und einen Schritt erst nach einer Prüfung als erledigt zählen. Wie beide Tools aufgebaut sind, wie sie zusammenarbeiten und wo sie nicht helfen."
pubDate: 2026-11-29
locale: de
tags: [agentic-playbooks, open-second-brain, agents, memory, workflows, claude-code]
ogImage: "/posters/og/posts/agentic-playbooks-and-open-second-brain.png"
prFileId: bcc2b233f942ae5d7de4d10374d848aba7e05ffab3e8abe0559405fd5fa1b1e6
---

Im Juni habe ich [geschrieben](/de/posts/open-second-brain-stable-and-hermes-workflows/), dass die nächste Schicht meiner Dark Factory aus Arbeitsgraphen statt langer Prompts bestehen würde - damals war das das Plugin Hermes Workflows. Seitdem ist fast ein halbes Jahr vergangen. Das Graphmodell hat überlebt, ist aber in ein eigenes Tool mit eigener Engine umgezogen, ohne Bindung an Hermes: **[Agentic Playbooks](https://github.com/itechmeat/agentic-playbooks)**, kurz APB. Und **[Open Second Brain](https://github.com/itechmeat/open-second-brain)**, das als Memory für mein Hermes angefangen hat, ist zum gemeinsamen Memory für alle meine Agents auf allen meinen Rechnern geworden.

Ich sehe mich immer noch als Entwickler, auch wenn ich zugeben muss - selbst Code zu schreiben, schaffe ich immer seltener, und warum, wissen alle. AI-Coding habe ich von Anfang an mit Begeisterung aufgenommen, und schon vor ein paar Jahren habe ich für mich entschieden, dass Widerstand keinen Sinn hat: LLMs würden immer klüger, und Coden von Hand würde ineffizient. Es gab immer mehr AI-Coding, das Tooling bekam Regeln, dann Skills, und die Modelle verschiedener Labs wurden abwechselnd besser. Irgendwann habe ich gemerkt, dass meinen Agents ein Memory fehlt, und was es auf dem Markt gab, gefiel mir nicht. So entstand Open Second Brain. Aus einem ähnlichen Grund kam später APB dazu: die Automatisierung von Routine, von der es in meiner Arbeit inzwischen ziemlich viel gibt.

In diesem Post geht es um beide Tools zugleich: **Open Second Brain ist das Memory der Agents, Agentic Playbooks sind ihre Hände**. Ich nehme vorweg: Das passt nicht für jeden. Viele haben schon eigene Tools, Ansätze und sogar Überzeugungen. Aber für manche kann es nützlich sein. Beide Projekte sind Open Source und kommen ganz ohne Telemetrie aus.

## Warum mir AGENTS.md und Skills nicht gereicht haben

Eins sage ich gleich: Ohne AGENTS.md, Skills und MCP geht es nicht, und meine Tools ersetzen sie nicht. Die Probleme beginnen, wenn es mehrere Agents gibt, mehrere Rechner und eine Routine, die sich zum zwanzigsten Mal wiederholt. Außerdem ist auch dein eigener Kontext nicht unendlich: Wer an vielen Projekten arbeitet, kann buchstäblich vergessen, worum er einen Agent gestern gebeten hat.

Claude Code hat ein eigenes automatisches Memory. Aber das ist das Memory von Claude Code: Codex auf meinem Desktop-Rechner und Hermes auf dem VPS sehen es nicht - jeder von ihnen hat sein eigenes. Ich musste immer wieder ähnliche Anweisungen schreiben, und Obsidian wurde zur Müllhalde für Prompts „für alle Fälle“.

Ein Skill ist eine gute Anweisung, aber eben nur eine Anweisung, gegen die ein Agent verstoßen kann, wenn er meint, es sei so besser. Ein Agent kann sie zur Hälfte ausführen und kumpelhaft „fertig“ sagen, und du erfährst davon erst, wenn du das Ergebnis selbst siehst. Ein Skill kann ein Modell wählen und einen Subagent starten, aber nur innerhalb seines eigenen Agents. Ich arbeite aber schon lange im Team: Den ernsthaften, verantwortungsvollen Code schreibt Claude Code, einfacheren Code schreibt GLM, Codex macht die Reviews, und DeepSeek erledigt die einfachen Schritte. Dieses Team hing an mir als Dispatcher, der die Aufgaben von Hand von einem Agent zum nächsten schob.

Kurz gesagt, ich habe enorm viel Zeit nicht mit Entwicklung verbracht, sondern damit, für meine Agents Gedächtnis und Aufpasser zu sein. Beide Tools sind aus dem Wunsch entstanden, mir diese Arbeit abzunehmen:

- **Memory** - meine Regeln, Entscheidungen und Korrekturen. Es ändert sich jeden Tag in kleinen Stücken, und alle Agents auf allen Rechnern sollen es sehen.
- **Hände** - die Arbeitsweise: welche Schritte, wer sie macht und womit das Ergebnis geprüft wird.

## Open Second Brain: wie aus einer Korrektur eine Regel wird

Wie Open Second Brain entstanden ist, habe ich schon [erzählt](/de/posts/how-i-built-open-second-brain/), deshalb hier nur, wie es heute aufgebaut ist.

Es ist ein Programm auf deinem Rechner, das sich über MCP-Server und Hooks mit den Agents verbindet. Unterstützt werden derzeit die wichtigsten Clients: Claude Code, Codex, OpenCode, Hermes Agent, Grok Build, dazu jeder MCP-Host.

Wer lieber schaut als liest - hier ist ein Video über Open Second Brain:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/1H7dMwz87j8" title="Open Second Brain: ein gemeinsames Memory für Claude Code, Codex und alle deine Agents" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

![Der Memory-Kreislauf von Open Second Brain: aufschreiben, speichern, einmal am Tag träumen, ausliefern, lesen und korrigieren](./osb-loop.png)

Während der Arbeit schreibt der Agent auf, was sich zu merken lohnt: meine Bemerkung, eine Entscheidung, eine Notiz zu einem Ereignis. Jeder Eintrag ist mit dem Namen des Agents signiert. Der Speicher wird nur ergänzt: Eine korrigierte oder aufgehobene Regel ist ein neuer Eintrag, und der alte bleibt bis zur Kompaktierung in der Historie. Eine Korrektur wird zum Beispiel so aufgezeichnet:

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

Einmal am Tag läuft ein `dream`-Pass: Er fasst wiederholte Korrekturen zu Regeln zusammen, schickt veraltete in Rente, führt die Themen und eine Wochenhistorie. Normalerweise startet er von selbst aus der ersten Agent-Session des Tages und holt verpasste Tage nach. Die Ausnahme ist ein Rechner, auf dem nur Agents ohne Hooks laufen und kein MCP-Server - genau darüber wird der Pass nämlich gestartet: Dort muss man ihn mit dem Befehl `o2b dream run` starten.

Zu Beginn jeder Session gibt ein Hook dem Agent eine Zusammenfassung: bestätigte Regeln, was in Rente gegangen ist, aktive Themen und den angepinnten Kontext der aktuellen Aufgabe. Wo es keine Hooks gibt, holt sich der Agent dasselbe über das MCP-Tool `brain_context`.

### Eine Bemerkung ist noch keine Regel

Schon früh in der Entwicklung bin ich auf berechtigte Kritik gestoßen: Wenn sich ein Agent etwas falsch merkt, geht er mir danach auf die Nerven, weil er es immer wieder falsch macht - er „weiß ja, wie es geht“. Deshalb hat eine Regel einen Lebenszyklus:

- Aus Beobachtungen entsteht eine Regel erst, wenn sich zu einem Thema innerhalb eines Zeitfensters drei gleiche Signale angesammelt haben (drei ist der Standardwert). Gegensätzliche Signale heben sich gegenseitig auf.
- Danach ist die Regel auf Probe. Bestätigt wird sie erst, wenn ein Agent in echter Arbeit vermerkt, dass er sie angewendet hat. Wird sie kein einziges Mal angewendet, läuft die Probezeit ab.
- Wenn es mindestens so viele Verstöße wie Anwendungen gibt, kommt die Regel in Quarantäne, und nach einem weiteren Verstoß geht sie in Rente.
- In Rente geht eine Regel auch nach 90 Tagen ohne Anwendung oder von Hand.
- Und wenn du einem Agent direkt sagst „merk dir das“, kann er die Regel sofort als bestätigt speichern, an Schwelle und Probezeit vorbei.

![Wie aus einer Korrektur eine Regel wird: Signale, neue Regel auf Probe, bestätigt, Quarantäne, in Rente](./rule-life.png)

In früheren Posts habe ich das Memory als einfache Markdown-Dateien im Vault beschrieben. Heute liegen die Einträge in einem separaten Speicher, und in menschenlesbarer Form kannst du sie zum Beispiel in Obsidian ablegen: Dort erscheint ihre Markdown-Darstellung - was die Agents über mich wissen, die Wochenhistorie, Entscheidungen, Themen. Schreibst du dort die Zeile einer Regel um, wird deine Formulierung zur Regel. Löschst du sie, geht die Regel in Rente. Die Suche funktioniert über Schlüsselwörter und mit Embeddings auch nach Bedeutung, und zwar nicht nur in den Einträgen, sondern auch in vergangenen Sessions.

Zwischen den Rechnern reist das Memory über dein eigenes Sync-Tool, bei mir ist das Syncthing. Open Second Brain selbst synchronisiert nichts und nirgendwohin, und das ist Absicht. So leben bei mir ein Laptop, ein Desktop-Rechner, mehrere VPS und ein Android-Gerät.

### Ein paar Zahlen

Ich führe dieses Memory seit Mai. Es enthält mehr als 10.000 Signale und mehr als 260 bestätigte Regeln, eine davon haben die Agents 83-mal angewendet.

Das Projekt ist etwas über ein halbes Jahr alt: mehr als 200 Releases, MIT-Lizenz. Im Juni habe ich mich über [71 Sterne](/de/posts/open-second-brain-stable-and-hermes-workflows/) gefreut, jetzt sind es mehr als 600.

Aber hier muss ich etwas gestehen: Vor etwa drei Monaten habe ich aufgehört, an der Entwicklung von Open Second Brain mitzuarbeiten. Sie lief vollständig autonom, ich habe nur ab und zu die PRs durchgesehen. Ich habe nicht einmal Aufgaben gestellt: Ein Agent hat jeden Tag selbst die News zum Thema „Memory“ gesichtet, Aufgaben aufs Kanban-Board gesetzt, Prioritäten vergeben und Pakete von Aufgaben zu einem Thema genommen, um eine neue Minor-Version zu entwickeln. Und das alles mit den „Händen“ - also mit Agentic Playbooks.

![Open Second Brain wird mit APB entwickelt: fünf Playbooks von der Idee bis zum Release](./osb-pipeline.png)

## Agentic Playbooks: Hände, die Schritt für Schritt vorgehen

Ein Playbook ist eine YAML-Datei mit einem Graphen aus Schritten (Nodes). Ein Schritt kann eine Aufgabe für einen Agent sein, ein normales Skript, eine Bedingung, ein verschachteltes Playbook oder ein Halt, an dem du entscheidest. Jeder Node hat sein eigenes Agent-Profil: welcher Agent (CLI), welches Modell, eine Liste von Fallbacks für den Fall, dass ein Agent nicht verfügbar ist, eigene Skills und einen eigenen Prompt.

YAML von Hand schreiben musst du nicht. Du erledigst die Arbeit einmal zusammen mit dem Agent und sagst „speichere das als Playbook“ - danach schreibt der Agent es selbst über die MCP-Tools von APB. Außerdem kann APB die Historie deiner Claude-Code- und Codex-Sessions auf diesem Rechner durchgehen, finden, was du wiederholst, und einen Entwurf vorschlagen.

Auch über APB gibt es ein Video:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/3fRMROnS_Ws" title="Agentic Playbooks: Der Agent erledigt die Arbeit jedes Mal gleich und beweist es" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

Hier ist das mitgelieferte Review-Playbook. Das ist eine gekürzte Fassung: Ich habe zwei von vier Zweigen behalten und die Prompts und Parameter entfernt. Die vollständige Datei liegt auf GitHub: [apb-code-review/playbook.yaml](https://github.com/itechmeat/agentic-playbooks/blob/main/bundled/playbooks/apb-code-review/playbook.yaml).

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
  # review_correctness und review_tests sind genauso aufgebaut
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

![Das Playbook apb-code-review: den Kandidaten festhalten, vier parallele Zweige mit Reviews und Prüfungen, ein gemeinsamer Bericht](./review-graph.png)

Meistens schreibe ich dem Agent einfach „mach ein Review von PR soundso“, und der Agent findet über MCP selbst das passende Playbook.

### „Fertig“ heißt: Die Prüfungen sind bestanden

APB zählt einen Schritt erst dann als erledigt, wenn die im Playbook genannten Prüfungen bestanden sind, und nicht, weil der Agent es gesagt hat. Wie stark diese Garantie ist, hängt von den Prüfungen selbst ab.

Im Beispiel oben hat der Reviewer die Pflichtfelder `role` und `findings`: Liefert er sie nicht, zählt der Schritt nicht. Aber das prüft die Form der Antwort, nicht die Qualität des Reviews, auch eine leere Liste von Findings besteht diese Prüfung. Deshalb bedeutet ein erfolgreicher Run dieses Playbooks „das Review wurde gemacht und der Bericht zusammengestellt“ und nicht „kann gemergt werden“, und genau so steht es auch in seiner Beschreibung. Eine stärkere Prüfung kann ein Skript sein: Tests, ein Linter, alles mit einem Exit-Code.

![Was mit einem Schritt passiert: Der Agent macht den Schritt, Prüfungen, der Schritt zählt oder wird wiederholt, und wenn die Versuche aufgebraucht sind - wird der Run gestoppt](./step-life.png)

### Profile und Fallbacks

Für verschiedene Nodes kann man verschiedene Executor-Profile festlegen: Agent, Modell und Fallbacks. Hier ist ein echtes Entwicklerprofil aus meinem Projekt:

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

Ist das Kontingent bei Claude aufgebraucht, übernimmt GLM den Schritt. Ist alles aufgebraucht, pausiert der Run und prüft später selbst, ob das Kontingent wieder da ist. Das funktioniert mit den Abos, die du schon hast, oder über die API.

### Ein Run übersteht Ausfälle

- Nach einem Absturz, einem aufgebrauchten Kontingent oder einem Neustart setzt `apb resume` den Run bei dem Schritt fort, an dem er stehen geblieben ist. Fertige Schritte laufen nicht noch einmal.
- Eine Mail oder ein Push über einen Connector, der als „einmal senden“ markiert ist, geht kein zweites Mal raus. Und wenn APB nicht erkennen kann, ob etwas rausgegangen ist oder nicht, fragt es dich, statt es noch einmal zu senden.
- Ein `human_review`-Schritt pausiert den Run und wartet auf deine Entscheidung im Chat mit dem Agent, im Terminal oder im Dashboard.
- Vor dem Start kannst du die ungefähren Kosten anhand früherer Runs desselben Playbooks sehen.

### Playbooks reparieren sich selbst

Playbooks sind von Anfang an auf Self-Improvement ausgelegt und können sich während der Arbeit verbessern: Ein Supervisor-Agent kann einen Run beobachten. Wenn ein Schritt auf ein Problem stößt, kann der Supervisor ihn nicht nur neu starten oder an ein anderes Profil geben, sondern auch das Playbook selbst korrigieren - direkt im laufenden Run oder für die nächsten.

Eine Korrektur für die nächsten Runs wird zur Kandidatenversion: Der nächste Start läuft schon auf der neuen Version. Klappt er, wird sie zur Hauptversion. Scheitert er, kehrt APB zur vorherigen zurück.

### Nicht nur für Code

Ich habe APB vor allem für die Entwicklung genutzt, aber es ist nicht auf solche Fälle beschränkt: Alles, was sich mit Agents automatisieren lässt, kann man als Playbook umsetzen.

Vor Kurzem saß ich am Flughafen und erfuhr, dass mein Sohn an der Universität angenommen wurde und wir eine Wohnung für ihn finden mussten. Zeit hatte ich. Innerhalb einer Stunde, vom Handy aus und mit schlechtem Internet, habe ich Claude Code gebeten, ein Playbook mit einem Scraper für die drei wichtigsten Immobilienportale in dieser Stadt zu schreiben. Alle fünf Minuten suchte es nach neuen Angeboten mit unseren Filtern, und über einen Bot kam alles übersichtlich aufbereitet in einen Telegram-Kanal, inklusive der Fahrzeit mit öffentlichen Verkehrsmitteln bis zur Uni.

APB unterstützt Connectors (einige sind mitgeliefert, man kann aber eigene schreiben) und die Arbeit mit MCP. Es kann also um Kunden und ein CRM gehen, um die tägliche Prüfung von Gesetzesänderungen im Kontext eines Unternehmens oder um alles Mögliche sonst.

## Wie sie zusammenarbeiten

APB startet dieselben Claude Code und Codex, die du selbst benutzt. Wenn Open Second Brain an den Agent angeschlossen ist, kann ein Node des Playbooks dieselbe Zusammenfassung der Regeln bekommen wie eine normale Session und genauso eine Korrektur aufschreiben.

Open Second Brain erinnert sich für alle Agents an dich und deine Projekte. APB erinnert sich daran, wie eine bestimmte Arbeit gemacht wird.

![Agentic Playbooks und Open Second Brain treffen sich im Agent: Ein Playbook-Schritt bekommt beim Start die Zusammenfassung der Regeln und schreibt eine Korrektur ins Memory](./together.png)

## Wo das nicht hilft

Ich sage gleich, was diese Tools nicht können und wer sie wahrscheinlich nicht braucht:

- **Ein Playbook klappt selten beim ersten Mal.** Die ersten Runs zeigen meist, dass ein Schritt nicht so beschrieben ist, wie du es geplant hattest, und du musst ihn nachbessern. Aber damit kommt der Agent in der Regel gut zurecht.
- **Prüfungen fangen Fehler ab, aber Agents machen trotzdem Fehler.** Ist eine Prüfung schwach, heißt „fertig“ wieder „der Agent hat es gesagt“.
- **Auch das Memory kann sich das Falsche merken.** Schwelle, Probezeit und Korrektur von Hand senken dieses Risiko, beseitigen es aber nicht.
- **Tokens spart das nicht.** Drei Reviewer kosten mehr als einer. Gespart wird deine Aufmerksamkeit.
- **Plattformen.** APB läuft nativ auf macOS und Linux, unter Windows - über WSL2, und die Sandbox für Schritte gibt es nur unter Linux.
- **Wenn du einen Agent auf einem Rechner hast** und dir AGENTS.md und Skills reichen - mach es dir nicht unnötig kompliziert. Und für eine einmalige Aufgabe braucht es auch kein Playbook: Es lohnt sich bei Routine.

## Wie es um die Sicherheit steht

Beide Tools laufen auf deinem Rechner oder zum Beispiel auf einem VPS, ohne Accounts und ohne Cloud-Dienste. Keines von beiden hat Telemetrie - sie schicken keine Nutzungsstatistiken irgendwohin.

Das Einzige, was rausgehen kann, ist ein Fehlerbericht über APB selbst. Wenn du dem Feedback zugestimmt hast (`apb init` fragt einmal danach), legt der Agent, der den Run beobachtet, von deinem Account aus ein [Issue auf GitHub](https://github.com/itechmeat/agentic-playbooks/issues) an, ohne Secrets und ohne deine Prompts.

Die Einträge von Open Second Brain liegen bei dir. Aber die Zusammenfassung der Regeln bekommt der Agent zusammen mit dem restlichen Kontext, und wenn er auf einem Cloud-Modell läuft, geht sie an den Anbieter. Daher die allgemeine Regel: Secrets besser nicht ins Memory schreiben.

Playbooks kann man teilen. Agents und Skripte in Playbooks arbeiten mit deinen Rechten, deshalb solltest du ein fremdes Playbook vor dem Start lesen, wie fremden Code. Bezahlte Arbeit über eine API startet standardmäßig nur mit deiner Zustimmung, und Schritte, die Isolation brauchen, laufen unter Linux in einer Sandbox, auf Wunsch auch ohne Netzwerk.

## So probierst du es aus

Beide Projekte liegen auf GitHub, in den READMEs gibt es kurze und ausführliche Installationsanleitungen:

- Open Second Brain: [github.com/itechmeat/open-second-brain](https://github.com/itechmeat/open-second-brain) (MIT)
- Agentic Playbooks: [github.com/itechmeat/agentic-playbooks](https://github.com/itechmeat/agentic-playbooks) (Apache 2.0)

Einfacher ist es aber, die Installation dem Agent zu überlassen. Dieser Prompt installiert beide Tools:

```text
Installiere auf diesem Rechner nacheinander zwei Tools.
1. Open Second Brain, ein gemeinsames Memory für Agents. Folge der Anleitung "Agent setup" aus https://raw.githubusercontent.com/itechmeat/open-second-brain/main/llms.txt
2. Sobald das Memory funktioniert, Agentic Playbooks (APB) für dieses Projekt. Folge der Installationsanleitung aus https://raw.githubusercontent.com/itechmeat/agentic-playbooks/main/llms.txt
3. Sorge dafür, dass die Agents in APB-Runs das Memory auch sehen: Setze in den APB-Profilen, die es brauchen, environment: full.
```

## Fazit

Meine wichtigste Erkenntnis: „Der Agent hat es vergessen“ und „der Agent hat nicht alles gemacht“ sind zwei verschiedene Probleme, und AGENTS.md allein löst sie nicht. Ich habe sie in Memory und Hände aufgeteilt, und in diesen Monaten sind beide Tools zu etwas geworden, das ich nicht bemerke, solange es funktioniert.

Über Bug-Reports und Kritik freue ich mich - Issues sind in beiden Repositories offen. Und mich interessiert, wie du solche Aufgaben löst: wer bei dir den Kontext zwischen verschiedenen Agents weiterträgt und wie, und wer prüft, dass wiederkehrende Arbeit vollständig erledigt ist. Wenn du einen eigenen Ansatz oder ein ähnliches Tool hast, erzähl mir davon auf [X](https://x.com/techmeat).
