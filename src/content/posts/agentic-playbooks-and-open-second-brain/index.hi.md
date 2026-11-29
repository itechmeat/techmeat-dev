---
title: "हाथों को सब याद है: Claude Code, Codex और दूसरे agents के लिए साझा memory और playbooks"
description: "Open Second Brain मेरे सभी agents की साझा memory है, और Agentic Playbooks उनके हाथ हैं: playbooks जो step-by-step चलते हैं और किसी step को check होने के बाद ही पूरा मानते हैं. दोनों tools कैसे बने हैं, साथ में कैसे काम करते हैं और कहां मदद नहीं करेंगे."
pubDate: 2026-11-29
locale: hi
tags: [agentic-playbooks, open-second-brain, agents, memory, workflows, claude-code]
ogImage: "/posters/og/posts/agentic-playbooks-and-open-second-brain.png"
prFileId: 290c442e0dfaf9168b7df5c524f5e4721af7cfed50448ef1e4af2cb16ae19967
---

जून में मैंने [लिखा था](/hi/posts/open-second-brain-stable-and-hermes-workflows/) कि मेरी Dark Factory की अगली layer लंबे prompts की जगह work graphs होंगे - तब यह Hermes Workflows plugin था. लगभग आधा साल बीत गया है. Graph model बच गया, लेकिन वह अपने engine वाले एक अलग tool में चला गया, अब Hermes से बंधे बिना: **[Agentic Playbooks](https://github.com/itechmeat/agentic-playbooks)**, या छोटे में APB. और **[Open Second Brain](https://github.com/itechmeat/open-second-brain)**, जो मेरे Hermes की memory के तौर पर शुरू हुआ था, अब मेरी सभी machines पर मेरे सभी agents की साझा memory बन गया है.

मैं अब भी खुद को developer मानता हूं, हालांकि मानना पड़ेगा - खुद code लिखना कम होता जा रहा है, और वजह सब जानते हैं. AI coding को लेकर मैं शुरू से उत्साहित था, और करीब दो साल पहले ही मैंने अपने लिए तय कर लिया था कि विरोध करने का कोई मतलब नहीं: LLM और समझदार होते जाएंगे, और हाथ से coding करना efficient नहीं रहेगा. AI coding बढ़ती गई, tooling में पहले rules जुड़े, फिर skills, और अलग-अलग labs के models बारी-बारी से बेहतर होते गए. किसी मोड़ पर मुझे समझ आया कि मेरे agents के पास memory की कमी है, और बाजार में जो था, वह मुझे पसंद नहीं आया. ऐसे Open Second Brain आया. मिलती-जुलती वजह से बाद में APB आया - routine काम का automation, जो अब मेरे काम में काफी ज्यादा है.

इस post में दोनों tools की बात एक साथ है: **Open Second Brain agents की memory है, Agentic Playbooks agents के हाथ हैं**. पहले ही बता दूं: यह सबके लिए नहीं है. बहुत लोगों के पास पहले से अपने tools, तरीके और यहां तक कि मान्यताएं हैं. लेकिन किसी के काम आ सकता है. दोनों projects open source हैं और इनमें किसी भी तरह की telemetry नहीं है.

## मेरे लिए AGENTS.md और skills काफी क्यों नहीं थे

सीधे कह दूं: AGENTS.md, skills और MCP के बिना काम नहीं चलता, और मेरे tools उनकी जगह नहीं लेते. दिक्कत तब शुरू होती है जब agents कई हों, machines कई हों, और कोई routine बीसवीं बार दोहराया जा रहा हो. इसके अलावा आपका अपना context भी अनंत नहीं है: बहुत सारे projects पर काम करते हुए आप सचमुच भूल सकते हैं कि कल agent से क्या कहा था.

Claude Code की अपनी automatic memory है. लेकिन वह Claude Code की memory है: desktop पर Codex और VPS पर Hermes उसे नहीं देखते - दोनों की अपनी-अपनी है. मुझे बार-बार मिलते-जुलते instructions लिखने पड़ते थे, और Obsidian “शायद कभी काम आए” वाले prompts का कबाड़खाना बन गया.

Skill अच्छा instruction है, लेकिन आखिर वह instruction ही है, जिसे agent तोड़ सकता है अगर उसे लगे कि ऐसे बेहतर होगा. Agent उसे आधा करके बड़े दोस्ताना अंदाज में “हो गया” कह सकता है, और आपको यह तभी पता चलेगा जब आप खुद result देखेंगे. Skill model चुन सकता है और subagent चला सकता है, लेकिन अपने agent के दायरे में ही. और मैं लंबे समय से team के साथ काम करता हूं: गंभीर और जिम्मेदारी वाला code Claude Code लिखता है, आसान code GLM लिखता है, review Codex करता है, और simple steps DeepSeek करता है. यह team मुझ पर dispatcher की तरह टिकी थी, जो हाथ से tasks एक agent से दूसरे agent तक पहुंचाता था.

कुल मिलाकर, मेरा ढेर सारा समय development पर नहीं, बल्कि अपने agents के लिए memory और निगरानी रखने वाला बनने में जा रहा था. दोनों tools यही काम अपने सिर से उतारने की चाह से निकले:

- **Memory** - मेरे नियम, फैसले और सुधार. यह हर दिन छोटे-छोटे टुकड़ों में बदलती है, और इसे हर machine पर हर agent को दिखना चाहिए.
- **हाथ** - काम का क्रम: कौन से steps, उन्हें कौन करता है, और result किससे check होता है.

## Open Second Brain: सुधार नियम कैसे बनता है

Open Second Brain कैसे बना, यह मैं पहले ही [बता चुका हूं](/hi/posts/how-i-built-open-second-brain/), इसलिए यहां सिर्फ यह कि वह अब कैसे काम करता है.

यह आपकी machine पर चलने वाला program है, जो MCP servers और hooks के जरिए agents से जुड़ता है. अभी मुख्य clients supported हैं: Claude Code, Codex, OpenCode, Hermes Agent, Grok Build, और कोई भी MCP host.

अगर पढ़ने से ज्यादा देखना आसान है, तो यह रहा Open Second Brain पर video:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/1H7dMwz87j8" title="Open Second Brain: Claude Code, Codex और आपके सभी agents के लिए साझा memory" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

![Open Second Brain का memory loop: लिखना, संभालना, दिन में एक बार dream, पहुंचाना, पढ़ना और सुधारना](./osb-loop.png)

काम करते समय agent वह लिखता है जो याद रखने लायक है: मेरी टिप्पणी, कोई फैसला, किसी event का note. हर record पर agent का नाम होता है. Store में कुछ मिटता नहीं, सिर्फ जुड़ता है: सुधारा गया या रद्द किया गया नियम एक नया record है, और पुराना compaction तक history में रहता है. उदाहरण के लिए, सुधार ऐसे लिखा जाता है:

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

दिन में एक बार `dream` pass चलता है: वह बार-बार आने वाले सुधारों को नियमों में बदलता है, पुराने नियमों को retire करता है, topics और हफ्ते की history संभालता है. आमतौर पर वह दिन के पहले agent session से अपने आप शुरू होता है और छूटे हुए दिनों की भरपाई कर लेता है. अपवाद है ऐसी machine जहां सिर्फ बिना hooks वाले agents हैं और MCP server नहीं है, जिनके जरिए dream शुरू होता है: वहां उसे `o2b dream run` command से चलाना पड़ता है.

हर session की शुरुआत में hook agent को एक सारांश देता है: confirmed नियम, क्या retire हुआ, चालू topics, और मौजूदा task का pinned context. जहां hooks नहीं हैं, वहां agent यही चीज MCP tool `brain_context` से लेता है.

### एक टिप्पणी अभी नियम नहीं है

Development की शुरुआत में ही मुझे एक जायज आलोचना सुनने को मिली: अगर agent कुछ गलत याद कर ले, तो वह बार-बार गलत करके मेरी नाक में दम कर देगा - आखिर उसे “याद है कि कैसे करना है”. इसलिए नियम का एक lifecycle है:

- Observations से नियम तभी बनता है जब एक topic पर किसी time window में तीन एक जैसे signals जमा हो जाएं (तीन default value है). उल्टे signals एक-दूसरे को काट देते हैं.
- इसके बाद नियम probation पर रहता है. Confirmed वह तभी होता है जब कोई agent असली काम में दर्ज करे कि उसने उसे लागू किया. एक बार भी लागू नहीं हुआ - तो probation की अवधि खत्म हो जाती है.
- अगर violations लागू होने की संख्या से कम नहीं हैं, तो नियम quarantine में चला जाता है, और एक और violation के बाद retire हो जाता है.
- 90 दिन तक लागू न होने पर भी नियम retire होता है, और हाथ से भी किया जा सकता है.
- और अगर agent से सीधे कहें “याद रखो”, तो वह नियम को threshold और probation को छोड़कर सीधे confirmed के रूप में लिख सकता है.

![सुधार नियम कैसे बनता है: signals, probation पर नया नियम, confirmed, quarantine, retired](./rule-life.png)

पिछले posts में मैंने memory को vault में साधारण Markdown files के रूप में बताया था. अब records एक अलग store में रहते हैं, और इंसानों के पढ़ने लायक रूप में उन्हें, उदाहरण के लिए, Obsidian में रखा जा सकता है: वहां उनका Markdown view दिखता है - agents मेरे बारे में क्या जानते हैं, हफ्ते की history, फैसले, topics. वहां किसी नियम की line दोबारा लिखी - आपके शब्द ही नियम बन जाते हैं. Delete की - नियम retire हो जाता है. Search keywords से काम करता है, और embeddings के साथ अर्थ से भी, और सिर्फ records में नहीं, पिछले sessions में भी.

Machines के बीच memory आपके अपने sync tool से जाती है, मेरे मामले में Syncthing से. Open Second Brain खुद कुछ भी कहीं sync नहीं करता, और यह जानबूझकर है. मेरे यहां laptop, desktop, कई VPS और Android इसी तरह चलते हैं.

### कुछ आंकड़े

यह memory मैं मई से रख रहा हूं. इसमें 10 हजार से ज्यादा signals और 260 से ज्यादा confirmed नियम हैं, और उनमें से एक को agents ने 83 बार लागू किया है.

Project आधे साल से थोड़ा ज्यादा पुराना है: 200 से ज्यादा releases, MIT license. जून में मैं [71 stars](/hi/posts/open-second-brain-stable-and-hermes-workflows/) पर खुश था, अब 600 से ज्यादा हैं.

लेकिन यहां मुझे मानना होगा: करीब तीन महीने से मैंने Open Second Brain के development में हिस्सा लेना बंद कर दिया है. वह पूरी तरह autonomous तरीके से चला, मैं बस समय-समय पर PR देख लेता था. मैं tasks भी नहीं देता था: एक agent खुद हर दिन “memory” से जुड़ी खबरें देखता था, Kanban पर tasks डालता था, priorities तय करता था, और एक theme के tasks के batches उठाकर नया minor version बनाता था. और यह सब “हाथों” से हुआ - यानी Agentic Playbooks की मदद से.

![Open Second Brain APB पर develop होता है: idea से release तक पांच playbooks](./osb-pipeline.png)

## Agentic Playbooks: हाथ जो step-by-step चलते हैं

Playbook एक YAML file है जिसमें steps (nodes) का graph होता है. Step किसी agent के लिए task, साधारण script, condition, nested playbook, या ऐसा पड़ाव हो सकता है जहां फैसला आप करते हैं. हर node का अपना agent profile होता है: कौन सा agent (CLI), कौन सा model, fallbacks की list अगर कोई agent उपलब्ध न हो, अपनी skills और अपना prompt.

YAML हाथ से लिखने की जरूरत नहीं है. आप एक बार agent के साथ मिलकर काम करते हैं और कहते हैं “इसे playbook के रूप में save करो” - आगे agent उसे खुद APB के MCP tools से लिख देता है. और APB इस machine पर आपके Claude Code और Codex sessions की history देखकर, आप क्या दोहराते हैं यह ढूंढकर, draft भी सुझा सकता है.

APB पर भी video है:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/3fRMROnS_Ws" title="Agentic Playbooks: agent हर बार काम एक ही तरह करता है और यह साबित करता है" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

यह साथ में आने वाला review playbook है. यह छोटा किया गया version है: मैंने चार में से दो branches रखीं और prompts और parameters हटा दिए. पूरी file GitHub पर है: [apb-code-review/playbook.yaml](https://github.com/itechmeat/agentic-playbooks/blob/main/bundled/playbooks/apb-code-review/playbook.yaml).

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
  # review_correctness और review_tests भी इसी तरह बने हैं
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

![apb-code-review playbook: candidate तय करना, reviews और checks की चार parallel branches, साझा report](./review-graph.png)

आमतौर पर मैं agent को बस लिखता हूं “फलां PR का review करो”, और agent खुद MCP के जरिए सही playbook ढूंढ लेता है.

### “हो गया” तब, जब checks pass हो जाएं

APB किसी step को तभी पूरा मानता है जब playbook में बताए गए checks pass हों, इसलिए नहीं कि agent ने ऐसा कहा. यह guarantee कितनी मजबूत है, यह खुद checks पर निर्भर करता है.

ऊपर के example में reviewer के लिए `role` और `findings` fields जरूरी हैं: उन्हें नहीं लौटाया - step पूरा नहीं माना गया. लेकिन यह जवाब के रूप की जांच है, review की quality की नहीं, findings की खाली list भी इसे pass कर लेगी. इसलिए इस playbook के सफल run का मतलब है “review हो गया और report तैयार हो गई”, न कि “merge किया जा सकता है”, और उसके description में यह साफ लिखा है. ज्यादा मजबूत check कोई script हो सकता है: tests, linter, कुछ भी जिसका exit code हो.

![एक step के साथ क्या होता है: agent step करता है, checks, step पूरा माना जाता है या दोहराया जाता है, और जब attempts खत्म हो जाएं - run रोक दिया जाता है](./step-life.png)

### Profiles और fallbacks

अलग-अलग nodes के लिए अलग executor profiles तय किए जा सकते हैं: agent, model और fallbacks. यह मेरे project का एक असली developer profile है:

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

Claude का quota खत्म - step GLM उठा लेगा. सब कुछ खत्म - run pause हो जाएगा और बाद में खुद check करेगा कि quota वापस आया या नहीं. यह उन subscriptions पर चलता है जो आपके पास पहले से हैं, या API से.

### Run failures झेल जाता है

- Crash, खत्म हुए quota या reboot के बाद `apb resume` run को उसी step से आगे बढ़ाता है जहां वह रुका था. पूरे हो चुके steps दोबारा नहीं चलते.
- “एक बार भेजो” mark किए गए connector से जाने वाला email या push दूसरी बार नहीं जाएगा. और अगर APB समझ नहीं पाता कि वह गया या नहीं, तो वह दोबारा भेजने के बजाय आपसे पूछेगा.
- `human_review` step run को pause करता है और agent के साथ chat में, terminal में या dashboard में आपके फैसले का इंतजार करता है.
- Run से पहले उसी playbook के पिछले runs के आधार पर अनुमानित cost देखी जा सकती है.

### Playbooks खुद को ठीक करते हैं

Playbooks शुरू से self-improvement के लिए बने हैं और काम के दौरान बेहतर हो सकते हैं: run पर एक supervisor agent नजर रख सकता है. जब कोई step किसी problem पर अटकता है, तो supervisor उसे सिर्फ restart या किसी दूसरे profile को नहीं दे सकता, बल्कि खुद playbook को भी ठीक कर सकता है - सीधे मौजूदा run में या अगले runs के लिए.

अगले runs के लिए किया गया सुधार candidate बनता है: अगला run नए version पर ही चलता है. सफल रहा - वही main version बन जाता है. Fail हुआ - APB पिछले version पर लौट जाता है.

### सिर्फ code के लिए नहीं

मैंने APB ज्यादातर development के लिए इस्तेमाल किया, लेकिन यह ऐसे cases तक सीमित नहीं है: agents के साथ जो कुछ भी automate किया जा सकता है, वह playbook में बनाया जा सकता है.

हाल ही में airport पर बैठे हुए मुझे पता चला कि मेरे बेटे का university में admission हो गया है, और उसके लिए flat ढूंढना था. समय था. एक घंटे में, phone से और खराब internet पर, मैंने Claude Code से उस शहर की तीन मुख्य property listing sites का parser वाला playbook लिखवाया. वह हर पांच मिनट में हमारे filters वाले नए offers ढूंढता था, और सब कुछ bot के जरिए Telegram channel में सुविधाजनक रूप में आता था, public transport से university तक लगने वाले समय के साथ.

APB connectors support करता है (कुछ साथ में आते हैं, लेकिन आप अपने भी लिख सकते हैं) और MCP के साथ काम करता है. तो यह clients और CRM के साथ काम हो सकता है, किसी company के संदर्भ में कानूनों के updates की रोजाना जांच हो सकती है, या कुछ और भी.

## ये साथ में कैसे काम करते हैं

APB वही Claude Code और Codex चलाता है जिन्हें आप खुद इस्तेमाल करते हैं. अगर agent से Open Second Brain जुड़ा है, तो playbook का node भी नियमों का वही सारांश पा सकता है जो आम session को मिलता है, और उसी तरह सुधार लिख सकता है.

Open Second Brain सभी agents के लिए आपको और आपके projects को याद रखता है. APB याद रखता है कि कोई खास काम कैसे किया जाता है.

![Agentic Playbooks और Open Second Brain agent में मिलते हैं: playbook का step शुरू में नियमों का सारांश पाता है और memory में सुधार लिखता है](./together.png)

## यह कहां मदद नहीं करेगा

सीधे बता दूं कि ये tools क्या नहीं कर सकते और शायद किन्हें इनकी जरूरत नहीं है:

- **Playbook शायद ही पहली बार में ठीक बनता है.** पहले runs आमतौर पर दिखाते हैं कि step वैसा नहीं लिखा गया जैसा आपने सोचा था, और उसे ठीक करना पड़ता है. लेकिन agent आमतौर पर इसे ठीक से संभाल लेता है.
- **Checks गलतियां पकड़ते हैं, लेकिन agents फिर भी गलती करते हैं.** अगर check कमजोर है, तो “हो गया” का मतलब फिर से “agent ने ऐसा कहा” हो जाता है.
- **Memory भी गलत चीज याद रख सकती है.** Threshold, probation और हाथ से सुधार यह risk कम करते हैं, लेकिन खत्म नहीं करते.
- **इससे tokens नहीं बचते.** तीन reviewers एक से महंगे पड़ते हैं. बचता है आपका ध्यान.
- **Platforms.** APB macOS और Linux पर natively चलता है, Windows पर - WSL2 के जरिए, और steps के लिए sandbox सिर्फ Linux पर है.
- **अगर आपके पास एक machine पर एक agent है** और आपके लिए AGENTS.md और skills काफी हैं - तो चीजों को उलझाइए मत. और एक बार के task के लिए भी playbook की जरूरत नहीं: वह routine काम पर ही अपनी कीमत वसूलता है.

## सुरक्षा का क्या

दोनों tools आपके computer पर या, उदाहरण के लिए, VPS पर चलते हैं, बिना accounts और cloud services के. दोनों में से किसी में telemetry नहीं है - वे usage statistics कहीं नहीं भेजते.

बाहर सिर्फ एक चीज जा सकती है - खुद APB में किसी bug की report. अगर आपने feedback के लिए हामी भरी है (`apb init` इसके बारे में एक बार पूछता है), तो run पर नजर रखने वाला agent आपके account से [GitHub पर issue](https://github.com/itechmeat/agentic-playbooks/issues) खोलेगा, बिना secrets और आपके prompts के.

Open Second Brain के records आपके पास रहते हैं. लेकिन agent नियमों का सारांश बाकी context के साथ पाता है, और अगर वह cloud model पर चलता है, तो सारांश provider तक जाता है. इसलिए आम नियम: secrets memory में न लिखें तो बेहतर.

Playbooks share किए जा सकते हैं. Playbooks में agents और scripts आपकी permissions से चलते हैं, इसलिए किसी और का playbook चलाने से पहले उसे पढ़ लेना चाहिए, जैसे किसी और का code. Paid API काम default रूप से सिर्फ आपकी सहमति से शुरू होता है, और जिन steps को isolation चाहिए, वे Linux पर sandbox में चलते हैं, चाहें तो बिना network के भी.

## कैसे आजमाएं

दोनों projects GitHub पर हैं, और README में छोटे और विस्तृत installation instructions हैं:

- Open Second Brain: [github.com/itechmeat/open-second-brain](https://github.com/itechmeat/open-second-brain) (MIT)
- Agentic Playbooks: [github.com/itechmeat/agentic-playbooks](https://github.com/itechmeat/agentic-playbooks) (Apache 2.0)

लेकिन installation agent को सौंप देना ज्यादा आसान है. यह prompt दोनों tools install करता है:

```text
इस machine पर दो tools एक के बाद एक install करो.
1. Open Second Brain, agents के लिए साझा memory. इस file की "Agent setup" procedure follow करो: https://raw.githubusercontent.com/itechmeat/open-second-brain/main/llms.txt
2. Memory काम करने लगे, तब इस project के लिए Agentic Playbooks (APB). इस file की install procedure follow करो: https://raw.githubusercontent.com/itechmeat/agentic-playbooks/main/llms.txt
3. APB runs में agents को भी memory दिखे, ऐसा करो: APB के जिन profiles को इसकी जरूरत है, उनमें environment: full set करो.
```

## नतीजा

मेरे लिए मुख्य सबक: “agent भूल गया” और “agent ने पूरा काम नहीं किया” दो अलग problems हैं, और अकेले AGENTS.md इन्हें हल नहीं कर सकता. मैंने इन्हें memory और हाथों में बांट दिया, और इन महीनों में दोनों tools ऐसी चीज बन गए हैं जो काम करती रहें तो मुझे दिखती भी नहीं.

Bug reports और आलोचना पाकर मुझे खुशी होगी - दोनों repositories में issues खुले हैं. और मैं जानना चाहूंगा कि आप ऐसी problems कैसे हल करते हैं: अलग-अलग agents के बीच context कौन और कैसे ले जाता है, और कौन check करता है कि दोहराया जाने वाला काम पूरा हुआ. अगर आपका अपना तरीका या मिलता-जुलता tool है, तो मुझे [X](https://x.com/techmeat) पर बताइए.
