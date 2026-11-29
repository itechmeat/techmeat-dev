---
title: "হাত ঠিকই মনে রাখে: Claude Code, Codex ও অন্য agent-দের জন্য shared memory আর playbook"
description: "Open Second Brain আমার সব agent-এর shared memory, আর Agentic Playbooks তাদের হাত: playbook ধাপে ধাপে এগোয় এবং check পার না হলে কোনো step-কে সম্পন্ন ধরে না। দুটো tool কীভাবে তৈরি, কীভাবে একসাথে কাজ করে, আর কোথায় এরা কাজে আসবে না।"
pubDate: 2026-11-29
locale: bn
tags: [agentic-playbooks, open-second-brain, agents, memory, workflows, claude-code]
ogImage: "/posters/og/posts/agentic-playbooks-and-open-second-brain.png"
prFileId: 35f12002fe5c5d667e25aee7800d8e1775722f8e94f67fb4acdc8c317746deca
---

জুনে আমি [লিখেছিলাম](/bn/posts/open-second-brain-stable-and-hermes-workflows/) যে আমার Dark Factory-র পরের স্তর হবে লম্বা prompt-এর বদলে work graph - তখন সেটা ছিল Hermes Workflows plugin। প্রায় ছয় মাস কেটে গেছে। Graph model টিকে গেছে, কিন্তু নিজের engine-সহ আলাদা একটা tool-এ চলে গেছে, যা এখন আর Hermes-এর সাথে বাঁধা নয়: **[Agentic Playbooks](https://github.com/itechmeat/agentic-playbooks)**, সংক্ষেপে APB। আর **[Open Second Brain](https://github.com/itechmeat/open-second-brain)**, যেটা শুরু হয়েছিল আমার Hermes-এর memory হিসেবে, এখন আমার সব কম্পিউটারের সব agent-এর shared memory।

আমি এখনো নিজেকে developer মনে করি, যদিও স্বীকার করতে হবে - নিজের হাতে code লেখার সুযোগ দিন দিন কমছে, কারণটা সবাই জানে। AI coding নিয়ে আমি শুরু থেকেই উৎসাহী ছিলাম, আর বছর দুয়েক আগেই নিজের কাছে ঠিক করে নিয়েছিলাম যে বাধা দিয়ে লাভ নেই: LLM আরও বুদ্ধিমান হবে, হাতে code লেখা অদক্ষ হয়ে যাবে। AI coding বাড়তেই থাকল, tooling-এ প্রথমে rule জুড়ল, তারপর skill, আর বিভিন্ন lab-এর model পালা করে ভালো হতে থাকল। একসময় বুঝলাম, আমার agent-দের memory-র অভাব আছে, আর বাজারে যা ছিল তা আমার পছন্দ হয়নি। এভাবেই এল Open Second Brain। পরে প্রায় একই কারণে এল APB - রুটিন কাজের automation, যা এখন আমার কাজে বেশ অনেকটাই।

এই post-এ দুটো tool নিয়েই কথা: **Open Second Brain হলো agent-দের memory, Agentic Playbooks হলো agent-দের হাত**। আগে থেকেই বলে রাখি: এটা সবার জন্য নয়। অনেকেরই নিজস্ব tool, পদ্ধতি, এমনকি বিশ্বাস আছে। তবে কারও কাজে লাগতে পারে। দুটো project-ই open source, আর কোনো ধরনের telemetry নেই।

## কেন AGENTS.md আর skill আমার জন্য যথেষ্ট ছিল না

শুরুতেই বলে রাখি: AGENTS.md, skill আর MCP ছাড়া চলে না, আর আমার tool-গুলো এদের জায়গা নেয় না। সমস্যা শুরু হয় যখন agent কয়েকটা, machine কয়েকটা, আর একই রুটিন কাজ চলছে বিশতম বারের মতো। তাছাড়া আপনার নিজের context-ও অসীম নয়: অনেকগুলো project নিয়ে কাজ করতে করতে আপনি আক্ষরিক অর্থেই ভুলে যেতে পারেন গতকাল agent-কে কী করতে বলেছিলেন।

Claude Code-এর নিজস্ব automatic memory আছে। কিন্তু সেটা Claude Code-এর memory: desktop-এর Codex আর VPS-এর Hermes সেটা দেখতে পায় না - তাদের প্রত্যেকের নিজের memory। আমাকে বারবার একই ধরনের instruction লিখতে হতো, আর আমার Obsidian হয়ে উঠেছিল “যদি কাজে লাগে” ধরনের prompt-এর ভাগাড়।

Skill ভালো instruction, কিন্তু শেষ পর্যন্ত সেটা instruction-ই, আর agent যদি মনে করে অন্যভাবে করলে ভালো হবে, তাহলে সেটা ভাঙতে পারে। Agent কাজটা অর্ধেক করে দিব্যি বন্ধুর মতো বলে দিতে পারে “হয়ে গেছে”, আর আপনি সেটা জানবেন কেবল নিজে result দেখার পর। Skill model বেছে নিতে আর subagent চালাতে পারে, কিন্তু শুধু নিজের agent-এর ভেতরে। অথচ আমি অনেক দিন ধরে team নিয়ে কাজ করি: গুরুত্বপূর্ণ, দায়িত্বের code লেখে Claude Code, তুলনায় সহজ code লেখে GLM, review করে Codex, সহজ step করে DeepSeek। এই team টিকে ছিল আমার ওপর ভর করে, আমি ছিলাম dispatcher, যে হাতে করে এক agent থেকে আরেক agent-এ task সরিয়ে দেয়।

সব মিলিয়ে, আমার অনেক সময় যেত development-এ নয়, বরং নিজের agent-দের memory আর তদারককারী হয়ে থাকার পেছনে। দুটো tool-ই জন্মেছে এই কাজটা নিজের ঘাড় থেকে নামানোর ইচ্ছা থেকে:

- **Memory** - আমার rule, সিদ্ধান্ত আর সংশোধন। এটা প্রতিদিন ছোট ছোট টুকরোয় বদলায়, আর সব machine-এর সব agent-এর এটা দেখতে পাওয়া উচিত।
- **হাত** - কাজের ক্রম: কোন কোন step, কে সেগুলো করে, আর result কী দিয়ে check হয়।

## Open Second Brain: সংশোধন কীভাবে rule হয়ে ওঠে

Open Second Brain কীভাবে এল, সেটা আমি আগেই [বলেছি](/bn/posts/how-i-built-open-second-brain/), তাই এখানে শুধু এখন এটা কীভাবে কাজ করে সেটুকু।

এটা আপনার machine-এ চলা একটা program, যা MCP server আর hook দিয়ে agent-দের সাথে যুক্ত হয়। এখন প্রধান client-গুলো supported: Claude Code, Codex, OpenCode, Hermes Agent, Grok Build, আর যেকোনো MCP host।

পড়ার চেয়ে দেখা যদি সুবিধাজনক হয় - এই রইল Open Second Brain নিয়ে video:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/1H7dMwz87j8" title="Open Second Brain: Claude Code, Codex এবং আপনার সব agent-এর জন্য shared memory" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

![Open Second Brain-এর memory চক্র: লিখে রাখা, সংরক্ষণ, দিনে একবার dream, পৌঁছে দেওয়া, পড়া ও সংশোধন](./osb-loop.png)

কাজের সময় agent লিখে রাখে যা মনে রাখার মতো: আমার কোনো মন্তব্য, কোনো সিদ্ধান্ত, কোনো ঘটনার নোট। প্রতিটি record-এ agent-এর নাম সই করা থাকে। Store-এ শুধু যোগ হয়: সংশোধিত বা বাতিল করা rule একটা নতুন record, আর পুরোনোটা compaction পর্যন্ত history-তে থেকে যায়। যেমন, একটা সংশোধন এভাবে লেখা হয়:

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

দিনে একবার `dream` pass চলে: এটা বারবার আসা সংশোধনগুলোকে rule-এ পরিণত করে, পুরোনো হয়ে যাওয়া rule-গুলোকে অবসরে পাঠায়, topic আর সাপ্তাহিক history রাখে। সাধারণত এটা দিনের প্রথম agent session থেকে নিজে নিজেই শুরু হয় আর বাদ পড়া দিনগুলো পুষিয়ে নেয়। ব্যতিক্রম হলো এমন machine, যেখানে শুধু hook ছাড়া agent আছে আর MCP server নেই, অথচ এগুলো দিয়েই dream চালু হয়: সেখানে এটা `o2b dream run` command দিয়ে চালাতে হয়।

প্রতিটি session-এর শুরুতে hook agent-কে একটা সারসংক্ষেপ দেয়: নিশ্চিত rule, কী কী অবসরে গেছে, সক্রিয় topic আর বর্তমান task-এর pinned context। যেখানে hook নেই, সেখানে agent একই জিনিস নেয় MCP tool `brain_context` দিয়ে।

### একটা মন্তব্য এখনো rule নয়

Development-এর একদম শুরুতেই আমি একটা যুক্তিসঙ্গত সমালোচনার মুখোমুখি হয়েছিলাম: agent যদি কিছু ভুল মনে রাখে, তাহলে সে বারবার ভুল করে আমাকে জ্বালিয়ে মারবে - কারণ সে তো “মনে রেখেছে কীভাবে করতে হয়”। তাই rule-এর একটা জীবনচক্র আছে:

- পর্যবেক্ষণ থেকে rule জন্মায় শুধু তখনই, যখন একটা time window-এর মধ্যে একই topic-এ তিনটি একই রকম signal জমে (তিন হলো default মান)। বিপরীত signal একে অপরকে কাটাকাটি করে দেয়।
- এরপর rule থাকে পরীক্ষামূলক সময়ে। নিশ্চিত হয় কেবল তখন, যখন agent বাস্তব কাজে জানায় যে সে rule-টা প্রয়োগ করেছে। একবারও প্রয়োগ না হলে সময় ফুরিয়ে যায়।
- লঙ্ঘনের সংখ্যা যদি প্রয়োগের সংখ্যার চেয়ে কম না হয়, rule quarantine-এ যায়, আর আরেকবার লঙ্ঘন হলে অবসরে।
- 90 দিন প্রয়োগ না হলেও rule অবসরে যায়, আর হাতেও অবসরে পাঠানো যায়।
- আর agent-কে যদি সরাসরি বলেন “মনে রাখো”, সে rule-টা সঙ্গে সঙ্গে নিশ্চিত হিসেবে লিখে নিতে পারে, threshold আর পরীক্ষামূলক সময় এড়িয়ে।

![সংশোধন কীভাবে rule হয়: signal, পরীক্ষামূলক সময়ে নতুন rule, নিশ্চিত, quarantine, অবসরে](./rule-life.png)

আগের post-গুলোতে আমি memory-কে vault-এ রাখা সাধারণ Markdown file হিসেবে বর্ণনা করেছিলাম। এখন record-গুলো আলাদা একটা store-এ থাকে, আর মানুষের পড়ার মতো রূপে সেগুলো রাখা যায়, যেমন, Obsidian-এ: সেখানে দেখা যায় তাদের Markdown রূপ - agent-রা আমার সম্পর্কে কী জানে, সাপ্তাহিক history, সিদ্ধান্ত, topic। সেখানে কোনো rule-এর লাইন নতুন করে লিখলেন - আপনার লেখাটাই rule হয়ে যায়। মুছে দিলেন - rule অবসরে যায়। Search চলে keyword দিয়ে, আর embedding থাকলে অর্থ দিয়েও, এবং শুধু record-এ নয়, আগের session-গুলোতেও।

এক machine থেকে আরেক machine-এ memory যায় আপনার নিজের sync tool দিয়ে, আমার ক্ষেত্রে সেটা Syncthing। Open Second Brain নিজে কিছুই কোথাও sync করে না, এবং এটা ইচ্ছাকৃত। আমার laptop, desktop, কয়েকটা VPS আর Android এভাবেই চলে।

### কিছু সংখ্যা

মে মাস থেকে আমি এই memory রাখছি। এতে 10 হাজারের বেশি signal আর 260-এর বেশি নিশ্চিত rule আছে, তার একটা agent-রা প্রয়োগ করেছে 83 বার।

Project-এর বয়স ছয় মাসের একটু বেশি: 200-এর বেশি release, MIT license। জুনে আমি [71টা star](/bn/posts/open-second-brain-stable-and-hermes-workflows/) পেয়ে খুশি ছিলাম, এখন সেটা 600-এর বেশি।

তবে এখানে একটা স্বীকারোক্তি দিতে হবে: মাস তিনেক হলো আমি Open Second Brain-এর development-এ অংশ নেওয়া বন্ধ করেছি। Development চলেছে পুরোপুরি স্বয়ংক্রিয়ভাবে, আমি শুধু মাঝে মাঝে PR দেখে নিতাম। আমি এমনকি task-ও দিতাম না: agent নিজেই প্রতিদিন “memory” নিয়ে খবর দেখত, kanban-এ task তুলত, priority ঠিক করত আর নতুন minor version বানাতে একই topic-এর task-এর গুচ্ছ হাতে নিত। আর এই সবকিছু হয়েছে “হাত” দিয়ে - মানে Agentic Playbooks দিয়ে।

![Open Second Brain তৈরি হয় APB দিয়ে: idea থেকে release পর্যন্ত পাঁচটা playbook](./osb-pipeline.png)

## Agentic Playbooks: যে হাত ধাপে ধাপে কাজ করে

Playbook হলো একটা YAML file, যাতে step-এর (node-এর) একটা graph থাকে। একটা step হতে পারে agent-এর জন্য task, সাধারণ script, condition, ভেতরে বসানো আরেকটা playbook, অথবা এমন একটা বিরতি যেখানে সিদ্ধান্ত নেন আপনি। প্রতিটি node-এর নিজস্ব agent profile থাকে: কোন agent (CLI), কোন model, কোনো agent পাওয়া না গেলে fallback-এর তালিকা, নিজের skill আর নিজের prompt।

YAML হাতে লিখতে হয় না। আপনি একবার agent-এর সাথে মিলে কাজটা করেন আর বলেন “এটা playbook হিসেবে save করো” - এরপর agent নিজেই APB-র MCP tool দিয়ে সেটা লিখে ফেলে। আর APB এই machine-এ আপনার Claude Code ও Codex session-এর history ঘেঁটে দেখতে পারে, আপনি কী বারবার করছেন তা খুঁজে বের করতে পারে এবং একটা খসড়া প্রস্তাব করতে পারে।

APB নিয়েও video আছে:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/3fRMROnS_Ws" title="Agentic Playbooks: agent প্রতিবার একইভাবে কাজ করে এবং সেটা প্রমাণ করে" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

এই হলো সাথে আসা review playbook। এটা ছোট করা version: চারটা branch-এর মধ্যে দুটো রেখেছি, আর prompt ও parameter বাদ দিয়েছি। পুরো file GitHub-এ আছে: [apb-code-review/playbook.yaml](https://github.com/itechmeat/agentic-playbooks/blob/main/bundled/playbooks/apb-code-review/playbook.yaml)।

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
  # review_correctness আর review_tests একইভাবে তৈরি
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

![apb-code-review playbook: candidate স্থির করা, review আর check-এর চারটা সমান্তরাল branch, একটা সম্মিলিত report](./review-graph.png)

সাধারণত আমি agent-কে শুধু লিখি “অমুক PR-এর review করো”, আর agent নিজেই MCP দিয়ে উপযুক্ত playbook খুঁজে নেয়।

### “হয়ে গেছে” মানে check পার হয়েছে

APB একটা step-কে সম্পন্ন ধরে কেবল তখন, যখন playbook-এ উল্লেখ করা check-গুলো পার হয়, agent বলেছে বলে নয়। এই guarantee কতটা শক্ত, তা নির্ভর করে check-গুলোর ওপর।

ওপরের উদাহরণে reviewer-এর জন্য `role` আর `findings` field বাধ্যতামূলক: এগুলো না দিলে step গোনা হয় না। কিন্তু এটা উত্তরের আকারের check, review-এর মানের নয়, findings-এর খালি তালিকাও এটা পার হয়ে যাবে। তাই এই playbook-এর সফল run মানে “review হয়েছে আর report তৈরি হয়েছে”, “merge করা যায়” নয়, আর এর description-এ সরাসরি এটাই লেখা আছে। আরও শক্ত check হতে পারে একটা script: test, linter, exit code আছে এমন যেকোনো কিছু।

![একটা step-এর সাথে কী হয়: agent step করে, check হয়, step গোনা হয় অথবা আবার চেষ্টা, আর চেষ্টা ফুরিয়ে গেলে - run থেমে যায়](./step-life.png)

### Profile আর fallback

বিভিন্ন node-এর জন্য আলাদা executor profile দেওয়া যায়: agent, model আর fallback। এই হলো আমার project-এর একটা আসল developer profile:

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

Claude-এর quota শেষ - step-টা ধরে নেবে GLM। সব শেষ - run pause হয়ে যাবে আর পরে নিজেই check করবে quota ফিরেছে কি না। এটা চলে আপনার আগে থেকে থাকা subscription দিয়ে, অথবা API দিয়ে।

### Run বিভ্রাটেও টিকে থাকে

- Crash, quota শেষ হওয়া বা reboot-এর পরে `apb resume` run-টা সেই step থেকে চালিয়ে যায় যেখানে সেটা থেমেছিল। শেষ হওয়া step আবার চালানো হয় না।
- “একবারই পাঠাও” চিহ্ন দেওয়া connector দিয়ে পাঠানো email বা push দ্বিতীয়বার যাবে না। আর APB যদি বুঝতে না পারে সেটা গেছে কি না, সে আবার না পাঠিয়ে আপনাকে জিজ্ঞেস করবে।
- `human_review` step run-কে pause করে আর আপনার সিদ্ধান্তের অপেক্ষা করে - agent-এর সাথে chat-এ, terminal-এ বা dashboard-এ।
- চালানোর আগে একই playbook-এর আগের run-গুলোর ভিত্তিতে আনুমানিক খরচ দেখে নেওয়া যায়।

### Playbook নিজেরাই নিজেদের ঠিক করে

Playbook শুরু থেকেই self-improvement হিসেবে তৈরি, আর কাজ চলতে চলতে উন্নত হতে পারে: একটা supervisor agent run-এর ওপর নজর রাখতে পারে। কোনো step সমস্যায় আটকে গেলে supervisor শুধু সেটা আবার চালাতে বা অন্য profile-কে দিয়ে দিতেই পারে না, playbook-টাকেও ঠিক করতে পারে - চলতি run-এই, অথবা পরের run-গুলোর জন্য।

পরের run-গুলোর জন্য করা পরিবর্তন candidate হয়ে যায়: পরের launch চলে নতুন version-এ। সফল হলে সেটাই main version হয়। ব্যর্থ হলে APB আগের version-এ ফিরে যায়।

### শুধু code-এর জন্য নয়

আমি APB মূলত development-এর জন্য ব্যবহার করেছি, কিন্তু এটা এমন case-এ সীমাবদ্ধ নয়: agent দিয়ে যা কিছু automate করা যায়, সবই playbook হিসেবে বানানো যায়।

কিছুদিন আগে বিমানবন্দরে বসে জানতে পারলাম, আমার ছেলে বিশ্ববিদ্যালয়ে ভর্তির সুযোগ পেয়েছে, আর ওর জন্য একটা ফ্ল্যাট খুঁজতে হবে। হাতে সময় ছিল। এক ঘণ্টার মধ্যে, ফোন থেকে আর খারাপ ইন্টারনেট নিয়ে, আমি Claude Code-কে বললাম ওই শহরের তিনটা প্রধান property listing site-এর parser-সহ একটা playbook লিখে দিতে। প্রতি পাঁচ মিনিটে সেটা আমাদের দরকারি filter মেনে নতুন listing খুঁজত, আর bot দিয়ে Telegram channel-এ সব সুবিধাজনক আকারে চলে আসত, গণপরিবহনে বিশ্ববিদ্যালয় পর্যন্ত যেতে কত সময় লাগে সেটাসহ।

APB connector support করে (কিছু সাথেই আসে, তবে নিজেও লিখতে পারেন) আর MCP-র সাথে কাজ করে। তাই এটা হতে পারে client আর CRM নিয়ে কাজ, প্রতিষ্ঠানের প্রেক্ষাপটে আইনের পরিবর্তন প্রতিদিন check করা, বা অন্য যেকোনো কিছু।

## দুটো একসাথে কীভাবে কাজ করে

APB সেই একই Claude Code আর Codex চালায়, যেগুলো আপনি নিজে ব্যবহার করেন। Agent-এর সাথে Open Second Brain যুক্ত থাকলে playbook-এর node সাধারণ session-এর মতোই rule-এর সারসংক্ষেপ পেতে পারে, আর একইভাবে সংশোধন লিখে রাখতে পারে।

Open Second Brain সব agent-এর জন্য আপনাকে আর আপনার project-গুলোকে মনে রাখে। APB মনে রাখে নির্দিষ্ট একটা কাজ কীভাবে করতে হয়।

![Agentic Playbooks আর Open Second Brain মেলে agent-এ: playbook-এর step শুরুতে rule-এর সারসংক্ষেপ পায় আর memory-তে সংশোধন লেখে](./together.png)

## কোথায় এটা কাজে আসবে না

সোজাসুজি বলি, এই tool-গুলো কী পারে না আর কাদের সম্ভবত এগুলো লাগবে না:

- **Playbook খুব কমই প্রথমবারে ঠিকঠাক হয়।** প্রথম কয়েকটা run সাধারণত দেখিয়ে দেয় যে কোনো step আপনি যেভাবে ভেবেছিলেন সেভাবে বর্ণনা করা হয়নি, আর সেটা ঠিক করতে হয়। তবে agent সাধারণত এটা ভালোভাবেই সামলায়।
- **Check ভুল ধরে, কিন্তু agent তবুও ভুল করে।** Check দুর্বল হলে “হয়ে গেছে” আবার মানে দাঁড়ায় “agent তাই বলেছে”।
- **Memory-ও ভুল জিনিস মনে রাখতে পারে।** Threshold, পরীক্ষামূলক সময় আর হাতে সংশোধন এই ঝুঁকি কমায়, কিন্তু দূর করে না।
- **এতে token বাঁচে না।** তিনজন reviewer একজনের চেয়ে বেশি খরচের। বাঁচে আপনার মনোযোগ।
- **Platform।** APB native-ভাবে চলে macOS আর Linux-এ, Windows-এ - WSL2 দিয়ে, আর step-এর sandbox আছে শুধু Linux-এ।
- **আপনার যদি এক machine-এ একটাই agent থাকে** আর AGENTS.md ও skill-ই যথেষ্ট হয় - জটিল করবেন না। আর একবারের কাজের জন্যও playbook লাগে না: এটা লাভজনক হয় রুটিন কাজে।

## নিরাপত্তার কী অবস্থা

দুটো tool-ই চলে আপনার কম্পিউটারে, অথবা ধরুন কোনো VPS-এ, কোনো account বা cloud service ছাড়া। কোনোটাতেই telemetry নেই - এরা ব্যবহারের পরিসংখ্যান কোথাও পাঠায় না।

একমাত্র যা বাইরে যেতে পারে - তা হলো APB-র নিজের কোনো error report। আপনি যদি feedback-এ সম্মতি দিয়ে থাকেন (`apb init` এটা একবার জিজ্ঞেস করে), তাহলে যে agent run-এর ওপর নজর রাখে, সে আপনার account থেকে [GitHub-এ issue](https://github.com/itechmeat/agentic-playbooks/issues) খুলবে, secret বা আপনার prompt ছাড়া।

Open Second Brain-এর record আপনার কাছেই থাকে। কিন্তু agent rule-এর সারসংক্ষেপ পায় বাকি context-এর সাথেই, আর সে যদি cloud model-এ চলে, তাহলে সারসংক্ষেপটা provider-এর কাছে যায়। তাই সাধারণ নিয়ম: memory-তে secret না লেখাই ভালো।

Playbook শেয়ার করা যায়। Playbook-এর agent আর script আপনার permission নিয়ে চলে, তাই অন্যের playbook চালানোর আগে পড়ে নেওয়া উচিত, যেমন অন্যের code পড়ে নেন। Default হিসেবে API-র paid কাজ শুরু হয় শুধু আপনার সম্মতিতে, আর যেসব step-এ isolation দরকার, সেগুলো Linux-এ sandbox-এ চলে, চাইলে network ছাড়াও।

## কীভাবে চেষ্টা করবেন

দুটো project-ই GitHub-এ আছে, README-তে সংক্ষিপ্ত আর বিস্তারিত installation নির্দেশনা আছে:

- Open Second Brain: [github.com/itechmeat/open-second-brain](https://github.com/itechmeat/open-second-brain) (MIT)
- Agentic Playbooks: [github.com/itechmeat/agentic-playbooks](https://github.com/itechmeat/agentic-playbooks) (Apache 2.0)

তবে installation-এর ভার agent-কে দেওয়াই সহজ। এই prompt দুটো tool-ই install করে:

```text
এই machine-এ একটার পর একটা দুটো tool install করো।
1. Open Second Brain, agent-দের জন্য shared memory। এখান থেকে "Agent setup" procedure অনুসরণ করো: https://raw.githubusercontent.com/itechmeat/open-second-brain/main/llms.txt
2. Memory কাজ শুরু করলে, এই project-এর জন্য Agentic Playbooks (APB)। এখান থেকে installation procedure অনুসরণ করো: https://raw.githubusercontent.com/itechmeat/agentic-playbooks/main/llms.txt
3. APB-র run-এ agent-রা যেন memory-ও দেখতে পায়: APB-র যে profile-গুলোতে এটা দরকার, সেখানে environment: full সেট করো।
```

## শেষ কথা

আমার কাছে মূল শিক্ষা: “agent ভুলে গেছে” আর “agent সবটা করেনি” - এ দুটো আলাদা সমস্যা, আর শুধু একটা AGENTS.md দিয়ে এদের সমাধান হয় না। আমি এদের ভাগ করেছি memory আর হাতে, আর এই কয় মাসে দুটো tool-ই এমন জিনিস হয়ে উঠেছে, যা কাজ করতে থাকলে আমি টেরও পাই না।

Bug report আর সমালোচনা পেলে খুশি হব - দুটো repository-তেই issue খোলা আছে। আর আমার জানতে ইচ্ছে করে, আপনারা এ ধরনের সমস্যা কীভাবে সামলান: কে আর কীভাবে বিভিন্ন agent-এর মধ্যে context নিয়ে যায়, আর কে check করে যে বারবার হওয়া কাজটা পুরোটা শেষ হয়েছে। আপনার যদি নিজস্ব পদ্ধতি বা এমন কোনো tool থাকে, আমাকে [X](https://x.com/techmeat)-এ জানান।
