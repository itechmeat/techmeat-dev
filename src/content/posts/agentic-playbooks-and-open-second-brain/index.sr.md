---
title: "Ruke pamte: zajednička memorija i playbook-i za Claude Code, Codex i druge agente"
description: "Open Second Brain je zajednička memorija za sve moje agente, a Agentic Playbooks su njihove ruke: playbook-i koji idu korak po korak i računaju korak kao završen tek posle provere. Kako su oba alata napravljena, kako rade zajedno i gde neće pomoći."
pubDate: 2026-11-29
locale: sr
tags: [agentic-playbooks, open-second-brain, agents, memory, workflows, claude-code]
ogImage: "/posters/og/posts/agentic-playbooks-and-open-second-brain.png"
prFileId: 5357588f5127ed5c7c643fc10d9935b4b43e3967d74b54744e8269a5c123f87b
---

U junu sam [pisao](/sr/posts/open-second-brain-stable-and-hermes-workflows/) da će sledeći sloj moje Dark Factory biti grafovi rada umesto dugačkih promptova - tada je to bio plugin Hermes Workflows. Prošlo je skoro pola godine. Model grafa je preživeo, ali se preselio u zaseban alat sa sopstvenim engine-om i više nije vezan za Hermes: **[Agentic Playbooks](https://github.com/itechmeat/agentic-playbooks)**, ili skraćeno APB. A **[Open Second Brain](https://github.com/itechmeat/open-second-brain)**, koji je počeo kao memorija za moj Hermes, postao je zajednička memorija za sve moje agente na svim mojim računarima.

I dalje sebe smatram developerom, iako moram da priznam - sve ređe stižem da sam pišem kod, a razloge svi razumeju. AI kodiranju sam od početka prišao s entuzijazmom i još pre par godina sam za sebe odlučio da nema smisla opirati se: LLM-ovi će postajati pametniji, a ručno kodiranje će postati neefikasno. AI kodiranja je bilo sve više, alati su obrastali pravilima, pa skill-ovima, a modeli različitih laboratorija su naizmenično postajali bolji. U nekom trenutku sam shvatio da mojim agentima nedostaje memorija, a ono što je postojalo na tržištu mi se nije dopadalo. Tako je nastao Open Second Brain. Iz sličnog razloga je kasnije nastao APB - automatizacija rutine, koje u mom poslu sada ima prilično mnogo.

Ovaj post je o oba alata odjednom: **Open Second Brain je memorija agenata, Agentic Playbooks su ruke agenata**. Unapred da kažem: ovo neće odgovarati svima. Mnogi već imaju svoje alate, pristupe, pa čak i uverenja. Ali nekome može dobro doći. Oba projekta su otvorenog koda i bez ikakve telemetrije.

## Zašto mi AGENTS.md i skill-ovi nisu bili dovoljni

Odmah da kažem: bez AGENTS.md, skill-ova i MCP-a se ne može, i moji alati ih ne zamenjuju. Problemi počinju kada imate više agenata, više mašina, a ista rutina se ponavlja po dvadeseti put. Osim toga, ni vaš lični kontekst nije beskonačan: kada radite na mnogo projekata, bukvalno možete da zaboravite šta ste juče tražili od agenta.

Claude Code ima svoju automatsku memoriju. Ali to je memorija Claude Code-a: Codex na desktopu i Hermes na VPS-u je ne vide - svaki od njih ima svoju. Morao sam iznova i iznova da pišem slične instrukcije, a Obsidian mi se pretvorio u smetlište promptova „za svaki slučaj“.

Skill je dobra instrukcija, ali ipak je to baš instrukcija, koju agent može da prekrši ako proceni da je tako bolje. Agent može da je odradi napola i drugarski kaže „gotovo“, a vi ćete to saznati tek kad sami vidite rezultat. Skill ume da izabere model i pokrene subagenta, ali u okviru svog agenta. A ja odavno radim sa timom: ozbiljan i odgovoran kod piše Claude Code, jednostavniji kod piše GLM, review radi Codex, jednostavne korake odrađuje DeepSeek. Takav tim se držao na meni kao na dispečeru koji ručno prebacuje zadatke s jednog agenta na drugog.

Ukratko, ogromno vreme sam trošio ne na razvoj, nego na to da svojim agentima budem memorija i nadzornik. Oba alata su izrasla iz želje da taj posao skinem sa sebe:

- **Memorija** - moja pravila, odluke i ispravke. Menja se svakog dana u malim komadićima, i treba da je vide svi agenti na svim mašinama.
- **Ruke** - redosled rada: koji koraci, ko ih radi i čime se proverava rezultat.

## Open Second Brain: kako ispravka postaje pravilo

Kako je nastao Open Second Brain, već sam [pričao](/sr/posts/how-i-built-open-second-brain/), pa ću ovde samo o tome kako je sada organizovan.

To je program na vašoj mašini koji se povezuje sa agentima preko MCP servera i hook-ova. Trenutno su podržani glavni klijenti: Claude Code, Codex, OpenCode, Hermes Agent, Grok Build, plus bilo koji MCP host.

Ako vam je lakše da gledate nego da čitate, evo videa o Open Second Brain-u:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/1H7dMwz87j8" title="Open Second Brain: zajednička memorija za Claude Code, Codex i sve vaše agente" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

![Krug memorije Open Second Brain-a: zapisati, čuvati, san jednom dnevno, dostaviti, pročitati i ispraviti](./osb-loop.png)

Tokom rada agent zapisuje ono što vredi zapamtiti: moju primedbu, odluku, belešku o događaju. Svaki zapis je potpisan imenom agenta. U skladište se samo dodaje: ispravljeno ili opozvano pravilo je novi zapis, a stari ostaje u istoriji do kompakcije. Ispravka se, na primer, zapisuje ovako:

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

Jednom dnevno se pokreće `dream` prolaz: ponovljene ispravke skuplja u pravila, zastarela pravila šalje u penziju, vodi teme i nedeljnu istoriju. Obično se pokrene sam iz prve agentske sesije u danu i nadoknadi propuštene dane. Izuzetak je mašina na kojoj su samo agenti bez hook-ova i nema MCP servera, a upravo se preko njih san pokreće: tamo ga treba pokrenuti komandom `o2b dream run`.

Na početku svake sesije hook daje agentu sažetak: potvrđena pravila, šta je otišlo u penziju, žive teme i prikačeni kontekst tekućeg zadatka. Tamo gde nema hook-ova, agent isto to dobija preko MCP alata `brain_context`.

### Jedna primedba još nije pravilo

Još na početku razvoja naleteo sam na opravdanu kritiku: ako agent nešto zapamti pogrešno, posle će me izluditi radeći pogrešno iznova i iznova - jer on „pamti kako treba“. Zato pravilo ima životni ciklus:

- Pravilo se iz zapažanja rađa tek kada se o jednoj temi skupe tri istovetna signala u vremenskom prozoru (tri je podrazumevana vrednost). Suprotni signali se međusobno poništavaju.
- Zatim je pravilo na probnom roku. Potvrđeno postaje tek kada agent u stvarnom radu zabeleži da ga je primenio. Ako ga nijednom ne primeni, rok ističe.
- Ako se skupi najmanje onoliko kršenja koliko i primena, pravilo ide u karantin, a posle još jednog kršenja - u penziju.
- U penziju se šalje i posle 90 dana bez primene, i ručno.
- A ako agentu direktno kažete „zapamti“, on može da zapiše pravilo odmah kao potvrđeno, mimo praga i probnog roka.

![Kako ispravka postaje pravilo: signali, novo pravilo na probnom roku, potvrđeno, karantin, u penziji](./rule-life.png)

U ranijim postovima opisivao sam memoriju kao obične Markdown fajlove u vault-u. Sada zapisi stoje u zasebnom skladištu, a u obliku čitljivom za ljude možete ih staviti, na primer, u Obsidian: tamo se prikazuje njihova Markdown verzija - šta agenti znaju o meni, nedeljna istorija, odluke, teme. Prepišete tamo red pravila - pravilo postaje vaša formulacija. Obrišete ga - pravilo ide u penziju. Pretraga radi po ključnim rečima, a sa embedding-ima i po značenju, i to ne samo po zapisima, nego i po prošlim sesijama.

Između mašina memorija putuje preko vašeg alata za sinhronizaciju, u mom slučaju to je Syncthing. Sam Open Second Brain ništa nigde ne sinhronizuje, i to je namerno. Kod mene tako žive laptop, desktop, nekoliko VPS-ova i Android.

### Malo brojeva

Memoriju vodim od maja. U njoj je više od 10 hiljada signala i više od 260 potvrđenih pravila, a jedno od njih agenti su primenili 83 puta.

Projekat ima nešto više od pola godine: više od 200 release-ova, MIT licenca. U junu sam se radovao [71 zvezdici](/sr/posts/open-second-brain-stable-and-hermes-workflows/), a sada ih ima više od 600.

Ali ovde moram da priznam: pre otprilike tri meseca prestao sam da učestvujem u razvoju Open Second Brain-a. Razvoj je išao potpuno autonomno, a ja sam samo povremeno pregledao PR-ove. Nisam čak ni zadavao zadatke: agent je sam svakog dana pregledao vesti o „memoriji“, stavljao zadatke na Kanban tablu, određivao prioritete i uzimao pakete zadataka iz jedne teme za razvoj nove minor verzije. I sve to je rađeno „rukama“ - odnosno uz pomoć Agentic Playbooks.

![Open Second Brain se razvija na APB-u: pet playbook-a od ideje do release-a](./osb-pipeline.png)

## Agentic Playbooks: ruke koje idu korak po korak

Playbook je YAML fajl sa grafom koraka (čvorova). Korak može biti zadatak za agenta, obična skripta, uslov, ugnežđeni playbook ili zaustavljanje na kom odlučujete vi. Svaki čvor ima svoj agentski profil: koji agent (CLI), koji model, listu fallback-a za slučaj da neki agent nije dostupan, svoje skill-ove i svoj prompt.

YAML ne morate da pišete ručno. Jednom odradite posao zajedno sa agentom i kažete „sačuvaj ovo kao playbook“ - dalje ga agent piše sam preko MCP alata APB-a. APB takođe ume da prođe kroz istoriju vaših Claude Code i Codex sesija na toj mašini, pronađe šta ponavljate i predloži nacrt.

I o APB-u postoji video:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/3fRMROnS_Ws" title="Agentic Playbooks: agent radi posao isto svaki put i to dokazuje" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

Evo playbook-a za review koji dolazi u kompletu. Ovo je skraćena verzija: ostavio sam dve grane od četiri i uklonio promptove i parametre. Ceo fajl je na GitHub-u: [apb-code-review/playbook.yaml](https://github.com/itechmeat/agentic-playbooks/blob/main/bundled/playbooks/apb-code-review/playbook.yaml).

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
  # review_correctness i review_tests su napravljeni isto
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

![Playbook apb-code-review: fiksirati kandidata, četiri paralelne grane review-a i provera, zajednički izveštaj](./review-graph.png)

Obično samo napišem agentu „uradi review tog i tog PR-a“, i agent sam pronađe odgovarajući playbook preko MCP-a.

### „Gotovo“ je kad su provere prošle

APB računa korak kao završen tek kada prođu provere navedene u playbook-u, a ne zato što je agent tako rekao. Koliko je to jaka garancija - zavisi od samih provera.

U primeru iznad reviewer ima obavezna polja `role` i `findings`: ako ih ne vrati, korak se ne računa. Ali to je provera oblika odgovora, a ne kvaliteta review-a, i prazna lista nalaza će je takođe proći. Zato uspešan run ovog playbook-a znači „review je urađen i izveštaj je sastavljen“, a ne „može da se merge-uje“, i to u njegovom opisu piše direktno. Jača provera može biti skripta: testovi, linter, bilo šta sa izlaznim kodom.

![Šta se dešava sa jednim korakom: agent radi korak, provere, korak se računa ili se ponavlja, a kad se pokušaji potroše - run se zaustavlja](./step-life.png)

### Profili i fallback-i

Za različite čvorove možete da zadate različite profile izvršilaca: agent, model i fallback-e. Evo stvarnog profila developera iz mog projekta:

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

Ako Claude-u ponestane kvote, korak preuzima GLM. Ako ponestane svega - run se pauzira i kasnije sam proverava da li se kvota vratila. Radi na pretplatama koje već imate, ili preko API-ja.

### Run preživljava padove

- Posle pada, potrošene kvote ili restarta `apb resume` nastavlja run od koraka na kom je stao. Završeni koraci se ne pokreću ponovo.
- Mejl ili push preko konektora označenog sa „pošalji jednom“ neće otići drugi put. A ako APB ne može da utvrdi da li je otišlo ili ne, pitaće vas umesto da pošalje ponovo.
- Korak `human_review` pauzira run i čeka vašu odluku u četu sa agentom, u terminalu ili u dashboard-u.
- Pre pokretanja možete da vidite okvirnu cenu na osnovu prethodnih run-ova istog playbook-a.

### Playbook-i sami sebe popravljaju

Playbook-i su od početka zamišljeni za self-improvement i umeju da se poboljšavaju u toku rada: run može da prati agent-supervizor. Kada korak naiđe na problem, supervizor može ne samo da ga ponovo pokrene ili prepusti drugom profilu, nego i da ispravi sam playbook - odmah u tekućem run-u ili za sledeće.

Ispravka za sledeće run-ove postaje kandidat: sledeće pokretanje već ide na novoj verziji. Ako prođe uspešno - ona postaje glavna. Ako padne - APB se vraća na prethodnu.

### Ne samo za kod

APB sam koristio uglavnom za razvoj, ali nije ograničen na takve slučajeve: sve što može da se automatizuje sa agentima može da se realizuje u playbook-u.

Nedavno sam, sedeći na aerodromu, saznao da je moj sin upisao fakultet i da treba da mu nađemo stan. Vremena je bilo. Za sat vremena, sa telefona i sa lošim internetom, zamolio sam Claude Code da napiše playbook sa parserom tri glavna sajta sa oglasima za nekretnine u tom gradu. Svakih pet minuta je tražio nove ponude sa filterima koji su nam bili potrebni, i sve je preko bota stizalo u Telegram kanal u preglednom obliku, uključujući vreme putovanja do fakulteta javnim prevozom.

APB podržava konektore (neki dolaze u kompletu, ali možete da napišete i svoje) i rad sa MCP-om. Tako da to može biti i rad sa klijentima i CRM-om, i svakodnevna provera izmena zakona u kontekstu preduzeća, i bilo šta drugo.

## Kako rade zajedno

APB pokreće iste Claude Code i Codex koje i sami koristite. Ako je Open Second Brain povezan sa agentom, čvor playbook-a može da dobije isti sažetak pravila kao i obična sesija, i na isti način da zapiše ispravku.

Open Second Brain za sve agente pamti stvari o vama i vašim projektima. APB pamti kako se radi konkretan posao.

![Agentic Playbooks i Open Second Brain se susreću u agentu: korak playbook-a na startu dobija sažetak pravila i upisuje ispravku u memoriju](./together.png)

## Gde ovo neće pomoći

Odmah da kažem šta ovi alati ne umeju i kome verovatno nisu potrebni:

- **Playbook retko uspe iz prve.** Prvi run-ovi obično pokažu da korak nije opisan onako kako ste planirali, i mora da se ispravlja. Ali agent s tim obično normalno izlazi na kraj.
- **Provere hvataju greške, ali agenti i dalje greše.** Ako je provera slaba, „gotovo“ opet znači „agent je tako rekao“.
- **I memorija može da zapamti pogrešnu stvar.** Prag, probni rok i ručna ispravka smanjuju taj rizik, ali ga ne uklanjaju.
- **Tokene ovo ne štedi.** Tri reviewer-a koštaju više od jednog. Štedi se vaša pažnja.
- **Platforme.** APB nativno radi na macOS-u i Linux-u, na Windows-u - preko WSL2, a sandbox za korake postoji samo na Linux-u.
- **Ako imate jednog agenta na jednoj mašini** i dovoljni su vam AGENTS.md i skill-ovi - ne komplikujte. A ni za jednokratan zadatak playbook nije potreban: on se isplati na rutini.

## Šta je sa bezbednošću

Oba alata rade na vašem računaru ili, na primer, na VPS-u, bez naloga i servisa u oblaku. Telemetrije nema ni u jednom od njih - statistiku korišćenja ne šalju nikuda.

Jedino što može da ode jeste izveštaj o grešci u samom APB-u. Ako ste pristali na povratnu vezu (`apb init` to pita jednom), agent koji prati run otvoriće [issue na GitHub-u](https://github.com/itechmeat/agentic-playbooks/issues) sa vašeg naloga, bez tajni i vaših promptova.

Zapisi Open Second Brain-a čuvaju se kod vas. Ali sažetak pravila agent dobija zajedno sa ostatkom konteksta, i ako radi na modelu u oblaku, sažetak odlazi provajderu. Zato opšte pravilo: tajne je bolje ne upisivati u memoriju.

Playbook-e možete da delite. Agenti i skripte u playbook-ima rade sa vašim pravima, zato tuđi playbook vredi pročitati pre pokretanja, kao i tuđi kod. Plaćeni rad preko API-ja podrazumevano počinje samo uz vašu saglasnost, a koraci kojima je potrebna izolacija na Linux-u se pokreću u sandbox-u, po želji i bez mreže.

## Kako da probate

Oba projekta su na GitHub-u, a u README-ju postoje kratka i detaljna uputstva za instalaciju:

- Open Second Brain: [github.com/itechmeat/open-second-brain](https://github.com/itechmeat/open-second-brain) (MIT)
- Agentic Playbooks: [github.com/itechmeat/agentic-playbooks](https://github.com/itechmeat/agentic-playbooks) (Apache 2.0)

Ali jednostavnije je prepustiti instalaciju agentu. Ovaj prompt instalira oba alata:

```text
Instaliraj na ovu mašinu dva alata, jedan za drugim.
1. Open Second Brain, zajedničku memoriju za agente. Prati proceduru "Agent setup" iz https://raw.githubusercontent.com/itechmeat/open-second-brain/main/llms.txt
2. Kada memorija proradi, Agentic Playbooks (APB) za ovaj projekat. Prati proceduru instalacije iz https://raw.githubusercontent.com/itechmeat/agentic-playbooks/main/llms.txt
3. Podesi da i agenti u APB run-ovima vide memoriju: u APB profilima kojima je potrebna postavi environment: full.
```

## Na kraju

Glavni zaključak za mene: „agent je zaboravio“ i „agent nije uradio sve“ - to su dva različita problema, i samo AGENTS.md ih ne rešava. Podelio sam ih na memoriju i ruke, i za ovih nekoliko meseci oba alata su postala nešto što ne primećujem dok rade.

Obradovaće me prijave bagova i kritika - issue-i su otvoreni u oba repozitorijuma. I zanima me kako vi rešavate slične zadatke: ko i kako prenosi kontekst između različitih agenata i proverava da je ponavljajući posao urađen u celosti. Ako imate svoj pristup ili sličan alat, javite mi na [X](https://x.com/techmeat).
