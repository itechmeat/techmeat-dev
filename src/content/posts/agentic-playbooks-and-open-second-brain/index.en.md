---
title: "Muscle Memory: Shared Memory and Playbooks for Claude Code, Codex and Other Agents"
description: "Open Second Brain is shared memory for all my agents, and Agentic Playbooks are their hands: playbooks that go step by step and count a step as done only after it is checked. How both tools are built, how they work together, and where they will not help."
pubDate: 2026-11-29
locale: en
tags: [agentic-playbooks, open-second-brain, agents, memory, workflows, claude-code]
prNumber: 11
ogImage: "/posters/og/posts/agentic-playbooks-and-open-second-brain.png"
prFileId: b95fc17ed518f66055f6387c5c747937643c80f27848cf45a48d036c1c96be9c
---

In June I [wrote](/posts/open-second-brain-stable-and-hermes-workflows/) that the next layer of my Dark Factory would be work graphs instead of long prompts - back then it was the Hermes Workflows plugin. Almost half a year has passed. The graph model survived, but it moved into a separate tool with its own engine, no longer tied to Hermes: **[Agentic Playbooks](https://github.com/itechmeat/agentic-playbooks)**, or APB for short. And **[Open Second Brain](https://github.com/itechmeat/open-second-brain)**, which started as memory for my Hermes, has become shared memory for all my agents on all my machines.

I still consider myself a developer, although I have to admit - I get to write code myself less and less, and everyone knows why. I was enthusiastic about AI coding from the start, and a couple of years ago I already decided for myself that there was no point in resisting: LLMs would keep getting smarter, and coding by hand would become inefficient. There was more and more AI coding, the tooling picked up rules, then skills, and models from different labs took turns getting better. At some point I realized that my agents lacked memory, and I did not like what was on the market. That is how Open Second Brain came about. APB came later for a similar reason: automating routine work, and there is now quite a lot of it in my job.

This post covers both tools at once: **Open Second Brain is the agents’ memory, Agentic Playbooks are the agents’ hands**. Jumping ahead: this will not suit everyone. Many people already have their own tools, approaches and even convictions. But someone may find it useful. Both projects are open source and have no telemetry of any kind.

## Why AGENTS.md and skills were not enough for me

Let me say it right away: you cannot do without AGENTS.md, skills and MCP, and my tools do not replace them. The trouble starts when you have several agents, several machines, and a routine you are running for the twentieth time. Besides, your own context is not infinite either: working on many projects, you can literally forget what you asked an agent for yesterday.

Claude Code has its own automatic memory. But it is Claude Code’s memory: Codex on my desktop and Hermes on my VPS cannot see it - each of them keeps its own. I had to write similar instructions again and again, and my Obsidian turned into a dump of prompts “just in case”.

A skill is a good instruction, but it is still exactly that, an instruction, and an agent can break it if it decides that something else would be better. An agent can do half of it and, like a good buddy, tell you “done”, and you find out only when you see the result yourself. A skill can pick a model and launch a subagent, but only within its own agent. And I have long worked with a team: Claude Code writes the serious, critical code, GLM writes the simpler code, Codex reviews, and DeepSeek does the simple steps. That team held together only because I was the dispatcher moving tasks from one agent to another by hand.

In short, I spent a huge amount of time not on development but on being memory and an overseer for my agents. Both tools grew out of a wish to take that job off my plate:

- **Memory** - my rules, decisions and corrections. It changes every day in small pieces, and every agent on every machine should see it.
- **Hands** - the way the work is done: which steps, who does them, and what checks the result.

## Open Second Brain: how a correction becomes a rule

I already [told the story](/posts/how-i-built-open-second-brain/) of how Open Second Brain came about, so here I will cover only how it works now.

It is a program on your machine that connects to your agents through MCP servers and hooks. The main clients are supported today: Claude Code, Codex, OpenCode, Hermes Agent, Grok Build, plus any MCP host.

If you prefer watching to reading, here is a video about Open Second Brain:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/1H7dMwz87j8" title="Open Second Brain: One shared memory for Claude Code, Codex and every agent you use" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

![The Open Second Brain memory loop: record, store, dream once a day, deliver, read and edit](./osb-loop.png)

While working, an agent records what is worth keeping: my remark, a decision, a note about an event. Every record is signed with the agent’s name. The store is append-only: a corrected or revoked rule is a new record, and the old one stays in the history until compaction. A correction, for example, is recorded like this:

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

Once a day a `dream` pass runs: it turns repeated corrections into rules, retires stale ones, and keeps the topics and a weekly history. It usually starts by itself from the first agent session of the day and catches up on missed days. The exception is a machine that has only agents without hooks and no MCP server, which are what trigger the dream: there you have to run it with `o2b dream run`.

At the start of every session a hook gives the agent a digest: confirmed rules, what was retired, live topics, and the pinned context of the current task. Where there are no hooks, the agent gets the same through the `brain_context` MCP tool.

### One remark is not a rule yet

Early in development I ran into fair criticism: if an agent remembers something wrong, it will then drive me mad by doing it wrong again and again - after all, it “remembers how it should be done”. That is why a rule has a lifecycle:

- A rule is born from observations only when three matching signals on one topic have accumulated within a time window (three is the default). Opposite signals cancel each other out.
- Then the rule is on probation. It becomes confirmed only when an agent reports in real work that it applied the rule. If it is never applied, the probation expires.
- If there are at least as many violations as applications, the rule goes into quarantine, and one more violation retires it.
- A rule is also retired after 90 days without being applied, or by hand.
- And if you tell an agent “remember this” directly, it can save the rule as confirmed right away, bypassing the threshold and the probation.

![How a correction becomes a rule: signals, a new rule on probation, confirmed, quarantine, retired](./rule-life.png)

In earlier posts I described the memory as plain Markdown files in a vault. Now the records live in a separate store, and you can put a human-readable version of them into Obsidian, for example: it shows their Markdown view - what the agents know about me, the weekly history, decisions, topics. Rewrite a rule’s line there and your wording becomes the rule. Delete it and the rule is retired. Search works by keywords, and with embeddings also by meaning, and not only over the records but over past sessions too.

Memory travels between machines through your own sync tool, in my case Syncthing. Open Second Brain itself does not sync anything anywhere, and that is deliberate. My laptop, my desktop, several VPSs and an Android phone all work this way.

### A few numbers

I have kept this memory since May. It holds more than 10,000 signals and more than 260 confirmed rules, and the agents have applied one of them 83 times.

The project is a little over six months old: more than 200 releases, MIT license. In June I was happy about [71 stars](/posts/open-second-brain-stable-and-hermes-workflows/), and now there are more than 600.

But here I have to confess: about three months ago I stopped taking part in the development of Open Second Brain. It ran fully autonomously, and I only looked through the PRs from time to time. I did not even set the tasks: every day an agent went through the news on “memory” by itself, put tasks on the kanban board, set priorities, and took batches of tasks on one theme to build a new minor version. And all of it was done by the “hands” - that is, with Agentic Playbooks.

![Open Second Brain is built with APB: five playbooks from idea to release](./osb-pipeline.png)

## Agentic Playbooks: hands that go step by step

A playbook is a YAML file with a graph of steps (nodes). A step can be a task for an agent, a plain script, a condition, a nested playbook, or a stop where you decide. Each node has its own agent profile: which agent (CLI), which model, a list of fallbacks in case some agent is unavailable, its own skills and its own prompt.

You do not have to write the YAML by hand. You do the work once together with your agent and say “save this as a playbook” - from there the agent writes it by itself through APB’s MCP tools. APB can also go through the history of your Claude Code and Codex sessions on the machine, find what you keep repeating, and suggest a draft.

There is a video about APB too:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/3fRMROnS_Ws" title="Agentic Playbooks: your AI agent does the job the same way every time, and proves it" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

Here is the bundled review playbook. This is a shortened version: I kept two branches out of four and removed the prompts and parameters. The full file is on GitHub: [apb-code-review/playbook.yaml](https://github.com/itechmeat/agentic-playbooks/blob/main/bundled/playbooks/apb-code-review/playbook.yaml).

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
  # review_correctness and review_tests are built the same way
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

![The apb-code-review playbook: pin the candidate, four parallel branches of reviews and checks, a shared report](./review-graph.png)

Usually I just tell my agent “review such-and-such PR”, and the agent finds the right playbook through MCP by itself.

### “Done” means the checks passed

APB counts a step as done only when the checks named in the playbook pass, not because the agent said so. How strong a guarantee that is depends on the checks themselves.

In the example above the reviewer has the required fields `role` and `findings`: if it does not return them, the step does not count. But that checks the shape of the answer, not the quality of the review, and an empty list of findings passes it too. So a successful run of this playbook means “the review was done and the report was assembled”, not “safe to merge”, and its description says so plainly. A stronger check can be a script: tests, a linter, anything with an exit code.

![What happens to one step: the agent does the step, checks, the step counts or is retried, and when the attempts run out - the run is stopped](./step-life.png)

### Profiles and fallbacks

Different nodes can have different executor profiles: agent, model and fallbacks. Here is a real developer profile from my project:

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

If Claude runs out of quota, GLM picks up the step. If everything runs out, the run pauses and later checks by itself whether the quota is back. It works on the subscriptions you already have, or through the API.

### A run survives failures

- After a crash, an exhausted quota or a reboot, `apb resume` continues the run from the step where it stopped. Finished steps do not run again.
- A message or a push through a connector marked “send once” will not go out a second time. And if APB cannot tell whether it went out or not, it asks you instead of sending it again.
- A `human_review` step pauses the run and waits for your decision in the chat with your agent, in the terminal or in the dashboard.
- Before a run you can see an estimated cost based on past runs of the same playbook.

### Playbooks fix themselves

Playbooks were built for self-improvement from the start and can get better as they run: a supervisor agent can watch a run. When a step hits a problem, the supervisor can not only retry it or hand it to another profile, but also fix the playbook itself - right in the current run or for the next ones.

A fix for the next runs becomes a candidate version: the next run already uses the new version. If it succeeds, that version becomes the main one. If it fails, APB goes back to the previous one.

### Not only about code

I have used APB mostly for development, but it is not limited to such cases: anything you can automate with agents can be built as a playbook.

Recently, while sitting in an airport, I found out that my son had got into university, and we needed to find a flat for him. I had time to spare. Within an hour, from my phone and on a bad connection, I asked Claude Code to write a playbook with a scraper for the three main property listing sites in that city. Every five minutes it looked for new listings matching our filters, and everything arrived in a Telegram channel through a bot in a convenient form, including the public transport travel time to the university.

APB supports connectors (some come bundled, but you can write your own) and works with MCP. So it can be work with clients and a CRM, a daily check of law updates relevant to a company, or anything else.

## How they work together

APB runs the same Claude Code and Codex you use yourself. If Open Second Brain is connected to the agent, a playbook node can get the same rule digest as a normal session and record a correction the same way.

Open Second Brain remembers you and your projects for all your agents. APB remembers how a specific job is done.

![Agentic Playbooks and Open Second Brain meet in the agent: a playbook step gets the rule digest at start and writes a correction to memory](./together.png)

## Where this will not help

Let me say up front what these tools cannot do and who probably does not need them:

- **A playbook rarely works the first time.** The first runs usually show that a step is not described the way you planned, and you have to fix it. But the agent usually handles that fine.
- **Checks catch mistakes, but agents still make them.** With a weak check, “done” again means “the agent said so”.
- **Memory can remember the wrong thing too.** The threshold, the probation and manual edits lower that risk, but do not remove it.
- **It does not save tokens.** Three reviewers cost more than one. What it saves is your attention.
- **Platforms.** APB runs natively on macOS and Linux, on Windows - through WSL2, and the step sandbox exists only on Linux.
- **If you have one agent on one machine** and AGENTS.md and skills are enough for you - do not complicate things. And a one-off task does not need a playbook either: it pays off on routine work.

## What about security

Both tools run on your computer or, for example, on a VPS, with no accounts and no cloud services. Neither of them has any telemetry - they do not send usage statistics anywhere.

The only thing that can leave is a bug report about APB itself. If you agreed to the feedback loop (`apb init` asks about it once), the agent watching a run files an [issue on GitHub](https://github.com/itechmeat/agentic-playbooks/issues) from your account, without secrets or your prompts.

Open Second Brain records are stored on your side. But the agent gets the rule digest along with the rest of its context, and if it runs on a cloud model, the digest goes to the provider. So the general rule: better not to put secrets into memory.

Playbooks can be shared. Agents and scripts in playbooks run with your permissions, so read someone else’s playbook before running it, as you would someone else’s code. By default, paid API work starts only with your consent, and steps that need isolation run in a sandbox on Linux, without network access if you want.

## How to try it

Both projects are on GitHub, and their READMEs have short and detailed install instructions:

- Open Second Brain: [github.com/itechmeat/open-second-brain](https://github.com/itechmeat/open-second-brain) (MIT)
- Agentic Playbooks: [github.com/itechmeat/agentic-playbooks](https://github.com/itechmeat/agentic-playbooks) (Apache 2.0)

But it is easier to hand the installation to your agent. This prompt installs both tools:

```text
Install two tools on this machine, one after the other.
1. Open Second Brain, shared memory for agents. Follow the "Agent setup" procedure in https://raw.githubusercontent.com/itechmeat/open-second-brain/main/llms.txt
2. Once memory works, Agentic Playbooks (APB) for this project. Follow the install procedure in https://raw.githubusercontent.com/itechmeat/agentic-playbooks/main/llms.txt
3. Make the agents in APB runs see the memory too: in the APB profiles that need it, set environment: full.
```

## The bottom line

My main takeaway: “the agent forgot” and “the agent did not finish” are two different problems, and AGENTS.md alone cannot solve them. I split them into memory and hands, and over these months both tools became something I do not notice while they work.

I will be glad to get bug reports and criticism - issues are open in both repositories. And I am curious how you handle problems like these: who carries the context between different agents and how, and who checks that repeated work is done in full. If you have your own approach or a similar tool, tell me about it on [X](https://x.com/techmeat).
