---
title: "肌肉记忆：Claude Code、Codex 和其他 agent 的共享记忆与 playbook"
description: "Open Second Brain 是我所有 agent 共用的记忆，Agentic Playbooks 是它们的手：playbook 一步一步执行，每一步只有通过检查才算完成。两个工具各自怎么构建、如何配合，以及它们在哪里帮不上忙。"
pubDate: 2026-11-29
locale: zh
tags: [agentic-playbooks, open-second-brain, agents, memory, workflows, claude-code]
ogImage: "/posters/og/posts/agentic-playbooks-and-open-second-brain.png"
prFileId: 11c9515989a30d9def3ceed6b1acf55e652d5763bb4a8f8e5a6beb401dbea19a
---

六月时我[写过](/zh/posts/open-second-brain-stable-and-hermes-workflows/)，我的 Dark Factory 的下一层会是工作图，而不是长 prompt，当时它还是 Hermes Workflows 插件。差不多半年过去了。图这个模型活了下来，但搬进了一个独立的工具，有自己的引擎，也不再绑定 Hermes：**[Agentic Playbooks](https://github.com/itechmeat/agentic-playbooks)**，简称 APB。而 **[Open Second Brain](https://github.com/itechmeat/open-second-brain)** 最初是给我的 Hermes 做的记忆，现在成了我所有电脑上所有 agent 的共享记忆。

我仍然认为自己是开发者，不过得承认，自己动手写代码的时候越来越少了，原因大家都懂。我从一开始就对 AI 编程抱有热情，早在两年前就给自己下了结论：抵抗没有意义，LLM 会越来越聪明，手写代码会变得低效。AI 编程越来越多，工具链先是长出了规则，后来又有了 skill，不同实验室的模型轮流变强。某个时候我意识到，我的 agent 缺少记忆，而市面上已有的东西我都不喜欢。Open Second Brain 就是这样来的。后来出于类似的原因又有了 APB：把日常的重复性工作自动化，现在我的工作里这类事情相当多。

这篇文章同时讲这两个工具：**Open Second Brain 是 agent 的记忆，Agentic Playbooks 是 agent 的手**。先把话说在前面：它并不适合所有人。很多人已经有了自己的工具、方法，甚至信念。但也许对某些人有用。两个项目都是开源的，没有任何遥测。

## 为什么 AGENTS.md 和 skill 对我来说不够

先说清楚：AGENTS.md、skill 和 MCP 都是离不开的，我的工具也不会取代它们。问题出现在 agent 不止一个、机器不止一台、同样的日常工作已经重复到第二十次的时候。另外，你自己的 context 也不是无限的：同时做很多项目时，你真的可能会忘记昨天让 agent 做了什么。

Claude Code 有自己的自动记忆。但那是 Claude Code 的记忆：台式机上的 Codex 和 VPS 上的 Hermes 都看不到它，它们各有各的。我不得不一遍又一遍地写类似的指令，我的 Obsidian 也变成了一个堆满“以防万一” prompt 的垃圾场。

skill 是好的指令，但说到底它仍然只是指令，agent 觉得别的做法更好时就可能不遵守。agent 可能只做了一半，就像哥们儿一样爽快地告诉你“搞定了”，而你要等到自己看到结果才会发现。skill 可以选模型、启动子 agent，但只能在它所属的那个 agent 内部。而我早就在用一个团队干活：严肃、关键的代码由 Claude Code 写，简单一些的代码由 GLM 写，Codex 做 review，DeepSeek 负责简单的步骤。这个团队全靠我当调度员撑着，我得亲手把任务从一个 agent 转给另一个。

总之，我花了大量时间，不是在开发上，而是在给自己的 agent 当记忆和监工。这两个工具都源于我想把这份活从自己身上卸下来：

- **记忆** - 我的规则、决定和纠正。它每天都在一点一点地变化，所有机器上的所有 agent 都应该能看到它。
- **手** - 做事的流程：有哪些步骤，由谁来做，用什么来检查结果。

## Open Second Brain：纠正如何变成规则

Open Second Brain 是怎么来的，我已经[讲过](/zh/posts/how-i-built-open-second-brain/)，所以这里只讲它现在是怎么运作的。

它是一个运行在你自己机器上的程序，通过 MCP server 和 hook 接入 agent。目前支持主要的客户端：Claude Code、Codex、OpenCode、Hermes Agent、Grok Build，以及任何 MCP host。

如果你更喜欢看视频而不是读文字，这里有一个关于 Open Second Brain 的视频：

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/1H7dMwz87j8" title="Open Second Brain：Claude Code、Codex 和你所有 agent 的共享记忆" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

![Open Second Brain 的记忆循环：记录、存储、每天一次 dream、交付、阅读和修改](./osb-loop.png)

工作过程中，agent 会记下值得记住的东西：我的一条意见、一个决定、一条关于某个事件的笔记。每条记录都署有 agent 的名字。存储只追加不改写：被修正或撤销的规则是一条新记录，旧的那条会留在历史里，直到 compaction 为止。比如，一条纠正是这样记录的：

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

每天会运行一次 `dream` pass：它把反复出现的纠正汇总成规则，让过时的规则退休，并维护主题和每周历史。通常它会在当天第一个 agent session 里自动启动，并把错过的日子补上。例外是这样的机器：上面只有不带 hook 的 agent，也没有 MCP server，而 dream 正是通过它们触发的。在那里需要用 `o2b dream run` 命令来运行它。

每个 session 开始时，hook 会给 agent 一份摘要：已确认的规则、哪些规则已经退休、活跃的主题，以及当前任务的 pinned context。没有 hook 的地方，agent 通过 MCP 工具 `brain_context` 拿到同样的内容。

### 一条意见还不是规则

还在开发初期，我就遇到了一个中肯的批评：如果 agent 记错了什么，之后它就会一次又一次地做错，把我烦死，毕竟它“记得应该怎么做”。所以规则有自己的生命周期：

- 只有在一个时间窗口内、同一个主题上积累了三个相同的信号（三是默认值），规则才会从观察中诞生。相反的信号会互相抵消。
- 之后规则进入试用期。只有当 agent 在真实工作中报告自己应用了它，它才会变成已确认。一次都没应用，试用期就会到期。
- 如果违反的次数不少于应用的次数，规则会进入隔离，再违反一次就退休。
- 90 天没有被应用的规则也会退休，也可以手动让它退休。
- 而如果你直接对 agent 说“记住这个”，它可以把规则直接记为已确认，跳过阈值和试用期。

![纠正如何变成规则：信号、处于试用期的新规则、已确认、隔离、已退休](./rule-life.png)

在之前的文章里，我把记忆描述成 vault 里的普通 Markdown 文件。现在记录存放在一个单独的存储里，而它们的人类可读版本可以放到比如 Obsidian 里：那里展示的是它们的 Markdown 视图，包括 agent 对我了解些什么、每周历史、决定和主题。在那里改写一行规则，你的措辞就成了规则。删掉它，规则就退休。搜索可以按关键词，有了 embedding 还能按语义，而且不只搜索记录，也能搜索过去的 session。

记忆在机器之间通过你自己的同步工具传递，我用的是 Syncthing。Open Second Brain 本身不会把任何东西同步到任何地方，这是有意为之。我的笔记本、台式机、几台 VPS 和一部 Android 手机都是这样工作的。

### 一些数字

我从五月开始积累这份记忆。里面有超过 1 万条信号和超过 260 条已确认的规则，其中一条被 agent 应用了 83 次。

这个项目才半年多一点：超过 200 个 release，MIT 许可证。六月时我还在为 [71 个 star](/zh/posts/open-second-brain-stable-and-hermes-workflows/) 高兴，现在已经超过 600 个了。

不过这里我得坦白：大约三个月前，我就不再参与 Open Second Brain 的开发了。开发完全自主进行，我只是时不时看一下 PR。我甚至不布置任务：agent 每天自己浏览关于“记忆”的新闻，把任务放到 Kanban 上，排好优先级，再挑出同一主题的一批任务来开发新的 minor 版本。所有这些都是由“手”完成的，也就是 Agentic Playbooks。

![Open Second Brain 用 APB 开发：从想法到 release 的五个 playbook](./osb-pipeline.png)

## Agentic Playbooks：一步一步做事的手

playbook 是一个 YAML 文件，里面是由步骤（节点）组成的图。一个步骤可以是给 agent 的任务、普通脚本、条件、嵌套的 playbook，或者一个由你来做决定的暂停点。每个节点都有自己的 agent profile：用哪个 agent（CLI）、哪个模型、某个 agent 不可用时的 fallback 列表、自己的 skill 和自己的 prompt。

YAML 不需要手写。你和 agent 一起把工作做一遍，然后说“把这个存成 playbook”，接下来 agent 会通过 APB 的 MCP 工具自己把它写出来。APB 还能翻看你在这台机器上的 Claude Code 和 Codex session 历史，找出你反复在做的事，并给出一份草稿。

APB 也有一个视频：

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/3fRMROnS_Ws" title="Agentic Playbooks：agent 每次都用同样的方式完成工作，并且能证明这一点" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

这是自带的 review playbook。这里是精简版：四个分支我只留了两个，去掉了 prompt 和参数。完整文件在 GitHub 上：[apb-code-review/playbook.yaml](https://github.com/itechmeat/agentic-playbooks/blob/main/bundled/playbooks/apb-code-review/playbook.yaml)。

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
  # review_correctness 和 review_tests 的结构相同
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

![apb-code-review playbook：固定候选版本，四个并行的 review 和检查分支，一份汇总报告](./review-graph.png)

平时我只要对 agent 说“review 一下某某 PR”，agent 就会通过 MCP 自己找到合适的 playbook。

### “完成”是指检查通过了

只有当 playbook 里指定的检查通过时，APB 才把这个步骤算作完成，而不是因为 agent 说完成了。这个保证有多强，取决于检查本身。

在上面的例子里，reviewer 有两个必填字段 `role` 和 `findings`：没有输出它们，这一步就不算数。但这检查的是回答的格式，而不是 review 的质量，一个空的问题列表同样能通过。所以这个 playbook 成功跑完，意思是“review 做了，报告也汇总了”，而不是“可以 merge 了”，它的描述里也明确这么写着。更强的检查可以是一个脚本：测试、linter，任何有退出码的东西。

![一个步骤会经历什么：agent 执行步骤，检查，步骤算数或者重试，尝试次数用完时 run 被停止](./step-life.png)

### Profile 和 fallback

不同的节点可以设置不同的执行者 profile：agent、模型和 fallback。这是我项目里一个真实的开发者 profile：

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

Claude 的额度用完了，GLM 会接手这一步。全都用完了，run 会暂停，稍后自己检查额度有没有恢复。它用的是你已有的订阅，或者通过 API。

### run 能扛过故障

- 崩溃、额度耗尽或重启之后，`apb resume` 会从 run 停下的那一步继续。已经完成的步骤不会重新运行。
- 通过标记为“只发送一次”的 connector 发出的邮件或推送，不会发第二次。如果 APB 无法判断它到底发出去没有，它会来问你，而不是再发一次。
- `human_review` 步骤会暂停 run，等你在和 agent 的聊天里、终端里或 dashboard 里做决定。
- 启动前，可以根据同一个 playbook 过去的 run 看到大致的成本。

### playbook 会自己修复自己

playbook 从一开始就是按 self-improvement 设计的，能在工作过程中不断改进：可以有一个 supervisor agent 盯着 run。当某一步遇到问题时，supervisor 不仅能重跑它或者把它交给另一个 profile，还能修改 playbook 本身，可以就在当前的 run 里改，也可以为之后的 run 改。

为之后的 run 做的修改会成为候选版本：下一次启动就用新版本。成功了，它就成为主版本。失败了，APB 就退回之前的版本。

### 不只是写代码

我主要把 APB 用在开发上，但它并不局限于这类场景：凡是能用 agent 自动化的事，都可以做成 playbook。

前不久我坐在机场时得知儿子考上了大学，需要给他找一套公寓。正好我有时间。一个小时之内，我用手机、在很差的网络下，让 Claude Code 写了一个 playbook，里面带一个解析器，抓取那座城市三个主要的房产信息网站。它每五分钟按我们需要的筛选条件搜索新房源，所有结果都通过 bot 以方便查看的形式推送到一个 Telegram 频道，连坐公共交通到学校的通勤时间都有。

APB 支持 connector（有些是自带的，你也可以自己写）和 MCP。所以它可以用来处理客户和 CRM，每天检查与企业相关的法规更新，或者做任何别的事。

## 两者如何配合

APB 启动的就是你自己平时用的那些 Claude Code 和 Codex。如果 agent 接入了 Open Second Brain，playbook 的节点就能拿到和普通 session 一样的规则摘要，也能同样地记录一条纠正。

Open Second Brain 为所有 agent 记住你和你的项目。APB 记住一项具体的工作该怎么做。

![Agentic Playbooks 和 Open Second Brain 在 agent 中交汇：playbook 的步骤在启动时拿到规则摘要，并把纠正写入记忆](./together.png)

## 它帮不上忙的地方

先说清楚这些工具做不到什么，以及谁大概不需要它们：

- **playbook 很少一次就写对。** 头几次 run 通常会暴露出某个步骤的描述和你的设想不一样，得去改。不过 agent 一般都能处理好。
- **检查能抓住错误，但 agent 还是会犯错。** 如果检查很弱，“完成”又会变回“agent 说完成了”。
- **记忆也可能记错。** 阈值、试用期和手动修改能降低这个风险，但不能消除它。
- **它不省 token。** 三个 reviewer 比一个贵。省下来的是你的注意力。
- **平台。** APB 原生支持 macOS 和 Linux，在 Windows 上要通过 WSL2，而步骤的沙箱只有 Linux 上才有。
- **如果你只在一台机器上用一个 agent**，而且 AGENTS.md 和 skill 已经够用，那就别把事情搞复杂。一次性的任务也用不着 playbook：它的价值体现在重复性的日常工作上。

## 安全方面

两个工具都运行在你的电脑上，或者比如一台 VPS 上，不需要账号，也不依赖云服务。两者都没有任何遥测，不会把使用统计发送到任何地方。

唯一可能发出去的，是关于 APB 本身的错误报告。如果你同意了反馈（`apb init` 会问你一次），那么盯着 run 的 agent 会用你的账号[在 GitHub 上提一个 issue](https://github.com/itechmeat/agentic-playbooks/issues)，其中不包含机密信息和你的 prompt。

Open Second Brain 的记录保存在你这边。但 agent 拿到的规则摘要是和其他 context 一起的，如果它跑在云端模型上，这份摘要就会发给模型提供方。所以通用的原则是：最好别把机密信息写进记忆。

playbook 可以分享。playbook 里的 agent 和脚本以你的权限运行，所以别人的 playbook 在运行前值得读一遍，就像对待别人的代码一样。默认情况下，按 API 付费的工作只有在你同意后才会开始，需要隔离的步骤在 Linux 上会在沙箱里运行，如果你愿意，还可以不给它联网。

## 如何试用

两个项目都在 GitHub 上，README 里有简短和详细的安装说明：

- Open Second Brain：[github.com/itechmeat/open-second-brain](https://github.com/itechmeat/open-second-brain)（MIT）
- Agentic Playbooks：[github.com/itechmeat/agentic-playbooks](https://github.com/itechmeat/agentic-playbooks)（Apache 2.0）

不过更简单的做法是把安装交给 agent。下面这个 prompt 会安装两个工具：

```text
在这台机器上依次安装两个工具。
1. Open Second Brain，给 agent 用的共享记忆。按照这个文件中的 "Agent setup" 流程操作：https://raw.githubusercontent.com/itechmeat/open-second-brain/main/llms.txt
2. 记忆正常工作后，为这个项目安装 Agentic Playbooks（APB）。按照这个文件中的安装流程操作：https://raw.githubusercontent.com/itechmeat/agentic-playbooks/main/llms.txt
3. 让 APB run 里的 agent 也能看到记忆：在需要记忆的 APB profile 里设置 environment: full。
```

## 总结

对我来说最主要的结论是：“agent 忘了”和“agent 没做完”是两个不同的问题，单靠 AGENTS.md 解决不了。我把它们分成了记忆和手，这几个月下来，两个工具都变成了只要在正常工作、我就注意不到的东西。

欢迎提 bug 报告和批评，两个仓库的 issue 都是开放的。我也很好奇你们是怎么处理这类问题的：谁、用什么方式在不同的 agent 之间传递 context，又是谁来检查重复性的工作是否完整做完。如果你有自己的方法或类似的工具，欢迎在 [X](https://x.com/techmeat) 上告诉我。
