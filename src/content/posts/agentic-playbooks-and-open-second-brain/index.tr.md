---
title: "Kas hafızası: Claude Code, Codex ve diğer ajanlar için ortak bellek ve playbook'lar"
description: "Open Second Brain tüm ajanlarım için ortak bellek, Agentic Playbooks ise onların elleri: adım adım ilerleyen ve bir adımı ancak kontrolden sonra tamamlanmış sayan playbook'lar. İki aracın nasıl kurgulandığı, birlikte nasıl çalıştıkları ve nerede işe yaramadıkları."
pubDate: 2026-11-29
locale: tr
tags: [agentic-playbooks, open-second-brain, agents, memory, workflows, claude-code]
ogImage: "/posters/og/posts/agentic-playbooks-and-open-second-brain.png"
prFileId: 4cc070601724755ffbd1e51a6049a9670f454e7ca3b2a8aabd72e3606ba07aff
---

Haziranda Dark Factory'min bir sonraki katmanının uzun prompt'lar yerine iş grafları olacağını [yazmıştım](/tr/posts/open-second-brain-stable-and-hermes-workflows/) - o zaman bu, Hermes Workflows plugin'iydi. Neredeyse yarım yıl geçti. Graf modeli hayatta kaldı, ama kendi motoru olan ayrı bir araca taşındı ve artık Hermes'e bağlı değil: **[Agentic Playbooks](https://github.com/itechmeat/agentic-playbooks)**, kısaca APB. Hermes'im için bellek olarak başlayan **[Open Second Brain](https://github.com/itechmeat/open-second-brain)** ise tüm bilgisayarlarımdaki tüm ajanlarımın ortak belleği oldu.

Kendimi hâlâ geliştirici olarak görüyorum, ama itiraf etmeliyim - kodu kendim yazma fırsatım giderek azalıyor, nedenini herkes biliyor. AI ile kodlamaya en başından heyecanla yaklaştım ve daha birkaç yıl önce direnmenin anlamı olmadığına karar verdim: LLM'ler akıllanmaya devam edecek, elle kod yazmak verimsiz hâle gelecekti. AI ile kodlama giderek arttı, araçlar önce kurallarla, sonra skill'lerle donandı, farklı laboratuvarların modelleri sırayla daha iyi hâle geldi. Bir noktada ajanlarımın bellekten yoksun olduğunu ve piyasadakilerin hoşuma gitmediğini fark ettim. Open Second Brain böyle doğdu. Benzer bir nedenle daha sonra APB ortaya çıktı - artık işimde epey yer tutan rutinin otomasyonu.

Bu yazı iki aracı birden anlatıyor: **Open Second Brain ajanların belleği, Agentic Playbooks ajanların elleri**. Baştan söyleyeyim: bu herkese uymayacak. Pek çok kişinin zaten kendi araçları, yaklaşımları, hatta kanaatleri var. Ama birilerinin işine yarayabilir. İki proje de açık kaynak ve hiçbir telemetri içermiyor.

## AGENTS.md ve skill'ler neden bana yetmedi

Hemen söyleyeyim: AGENTS.md, skill'ler ve MCP olmadan olmaz, benim araçlarım da onların yerini almıyor. Sorunlar birden fazla ajan, birden fazla makine olduğunda ve aynı rutin yirminci kez tekrarlandığında başlıyor. Ayrıca sizin kendi bağlamınız da sonsuz değil: birçok projeyle çalışırken dün ajandan ne istediğinizi kelimenin tam anlamıyla unutabiliyorsunuz.

Claude Code'un kendi otomatik belleği var. Ama bu Claude Code'un belleği: masaüstündeki Codex ve VPS'teki Hermes onu göremiyor - her birinin kendine ait bir belleği var. Benzer talimatları tekrar tekrar yazmak zorunda kalıyordum, Obsidian'ım da “ne olur ne olmaz” diye biriktirilen prompt'ların çöplüğüne döndü.

Skill iyi bir talimat, ama sonuçta tam olarak bir talimat: ajan başka bir yolun daha iyi olacağına karar verirse onu çiğneyebilir. Ajan onu yarım yapıp kanka rahatlığıyla “bitti” diyebilir, siz de bunu ancak sonucu kendiniz gördüğünüzde öğrenirsiniz. Skill bir model seçip alt ajan başlatabilir, ama kendi ajanının sınırları içinde. Ben ise uzun zamandır bir ekiple çalışıyorum: ciddi ve sorumluluk isteyen kodu Claude Code yazıyor, daha basit kodu GLM yazıyor, review'u Codex yapıyor, basit adımları DeepSeek hallediyor. Bu ekibi ayakta tutan, görevleri elle bir ajandan diğerine aktaran dispatcher olarak bendim.

Kısacası, muazzam bir zamanı geliştirmeye değil, ajanlarıma bellek ve gözetmen olmaya harcıyordum. İki araç da bu işi üzerimden atma isteğinden doğdu:

- **Bellek** - kurallarım, kararlarım ve düzeltmelerim. Her gün küçük parçalar hâlinde değişiyor ve tüm makinelerdeki tüm ajanların onu görmesi gerekiyor.
- **Eller** - işin düzeni: hangi adımlar, onları kim yapıyor ve sonuç neyle kontrol ediliyor.

## Open Second Brain: bir düzeltme nasıl kurala dönüşüyor

Open Second Brain'in nasıl ortaya çıktığını daha önce [anlatmıştım](/tr/posts/how-i-built-open-second-brain/), bu yüzden burada yalnızca şu an nasıl kurgulandığından bahsedeceğim.

Bu, makinenizde çalışan ve ajanlara MCP sunucuları ve hook'lar üzerinden bağlanan bir program. Şu anda başlıca istemciler destekleniyor: Claude Code, Codex, OpenCode, Hermes Agent, Grok Build, artı herhangi bir MCP host'u.

Okumaktansa izlemeyi tercih ediyorsanız, işte Open Second Brain hakkında bir video:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/1H7dMwz87j8" title="Open Second Brain: Claude Code, Codex ve tüm ajanlarınız için ortak bellek" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

![Open Second Brain bellek döngüsü: kaydet, sakla, günde bir kez rüya, ilet, oku ve düzelt](./osb-loop.png)

Çalışırken ajan hatırlanmaya değer olanı kaydediyor: benim bir yorumumu, bir kararı, bir olayla ilgili notu. Her kayıt ajanın adıyla imzalanıyor. Depoya yalnızca ekleme yapılıyor: düzeltilmiş ya da iptal edilmiş bir kural yeni bir kayıt oluyor, eskisi ise compaction'a kadar geçmişte kalıyor. Örneğin bir düzeltme şöyle kaydediliyor:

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

Günde bir kez bir `dream` geçişi çalışıyor: tekrarlanan düzeltmeleri kurallara dönüştürüyor, eskimiş kuralları emekliye ayırıyor, konuları ve haftalık geçmişi tutuyor. Genellikle günün ilk ajan oturumundan kendiliğinden başlıyor ve kaçırılan günleri telafi ediyor. İstisna, `dream` geçişini başlatan hook'ların ve MCP sunucusunun olmadığı, yalnızca hook'suz ajanların kurulu olduğu bir makine: orada onu `o2b dream run` komutuyla çalıştırmanız gerekiyor.

Her oturumun başında bir hook ajana bir özet veriyor: onaylanmış kurallar, neyin emekliye ayrıldığı, canlı konular ve mevcut görevin sabitlenmiş bağlamı. Hook'ların olmadığı yerde ajan aynı şeyi `brain_context` MCP aracıyla alıyor.

### Bir yorum henüz kural değil

Daha geliştirmenin başında yerinde bir eleştiriyle karşılaştım: ajan bir şeyi yanlış hatırlarsa, sonra aynı yanlışı tekrar tekrar yaparak beni çileden çıkarır - ne de olsa “nasıl yapılması gerektiğini hatırlıyor”. Bu yüzden bir kuralın yaşam döngüsü var:

- Gözlemlerden bir kural ancak aynı konuda bir zaman penceresi içinde üç aynı sinyal biriktiğinde doğuyor (üç varsayılan değer). Zıt sinyaller birbirini götürüyor.
- Sonra kural deneme süresine giriyor. Ancak bir ajan gerçek bir işte onu uyguladığını kaydettiğinde onaylanmış hâle geliyor. Bir kez bile uygulanmazsa süre doluyor.
- İhlaller en az uygulamalar kadar çoksa kural karantinaya alınıyor, bir ihlal daha olursa da emekliye ayrılıyor.
- Kural 90 gün uygulanmadan kalırsa da emekliye ayrılıyor, ayrıca elle de emekliye ayrılabiliyor.
- Ajana doğrudan “bunu aklında tut” derseniz, kuralı eşiği ve deneme süresini atlayarak hemen onaylanmış olarak kaydedebiliyor.

![Bir düzeltme nasıl kurala dönüşüyor: sinyaller, deneme süresindeki yeni kural, onaylandı, karantina, emekli](./rule-life.png)

Önceki yazılarda belleği bir vault içindeki düz Markdown dosyaları olarak anlatmıştım. Artık kayıtlar ayrı bir depoda duruyor, insanların okuyabileceği bir hâlini ise örneğin Obsidian'a koyabilirsiniz: orada kayıtların Markdown görünümü gösteriliyor - ajanların benim hakkımda bildikleri, haftalık geçmiş, kararlar, konular. Orada bir kuralın satırını yeniden yazarsanız kural sizin ifadeniz olur. Silerseniz kural emekliye ayrılır. Arama anahtar kelimelerle, embedding'lerle ise anlama göre de çalışıyor; üstelik yalnızca kayıtlarda değil, geçmiş oturumlarda da.

Bellek makineler arasında sizin senkronizasyon aracınızla taşınıyor, benim durumumda bu Syncthing. Open Second Brain'in kendisi hiçbir şeyi hiçbir yere senkronize etmiyor ve bu bilinçli bir tercih. Benim dizüstü bilgisayarım, masaüstüm, birkaç VPS ve Android'im bu şekilde çalışıyor.

### Birkaç rakam

Bu belleği mayıstan beri tutuyorum. İçinde 10 binden fazla sinyal ve 260'tan fazla onaylanmış kural var; ajanlar bunlardan birini 83 kez uyguladı.

Proje altı aylıktan biraz fazla: 200'den fazla release, MIT lisansı. Haziranda [71 star'a](/tr/posts/open-second-brain-stable-and-hermes-workflows/) seviniyordum, şimdi 600'ün üzerinde.

Ama burada itiraf etmeliyim: yaklaşık üç ay önce Open Second Brain'in geliştirilmesine katılmayı bıraktım. Geliştirme tamamen otonom ilerledi, ben yalnızca ara sıra PR'lara göz attım. Görev bile vermedim: bir ajan her gün “bellek” konusundaki haberleri kendi başına taradı, görevleri Kanban panosuna koydu, öncelikleri belirledi ve yeni bir minor sürüm geliştirmek için aynı temadaki görevleri paketler hâlinde aldı. Bütün bunlar “ellerle” yapıldı - yani Agentic Playbooks ile.

![Open Second Brain APB ile geliştiriliyor: fikirden release'e beş playbook](./osb-pipeline.png)

## Agentic Playbooks: adım adım ilerleyen eller

Playbook, adımlardan (node'lardan) oluşan bir graf içeren bir YAML dosyası. Bir adım bir ajan için görev, sıradan bir script, bir koşul, iç içe bir playbook ya da kararı sizin verdiğiniz bir durak olabilir. Her node'un kendi ajan profili var: hangi ajan (CLI), hangi model, bir ajan erişilemez olursa diye bir fallback listesi, kendi skill'leri ve kendi prompt'u.

YAML'ı elle yazmanıza gerek yok. İşi bir kez ajanınızla birlikte yapıyor ve “bunu playbook olarak kaydet” diyorsunuz - gerisini ajan APB'nin MCP araçlarıyla kendisi yazıyor. Ayrıca APB bu makinedeki Claude Code ve Codex oturumlarınızın geçmişini tarayıp neyi tekrarladığınızı bulabiliyor ve bir taslak önerebiliyor.

APB hakkında da bir video var:

<iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/3fRMROnS_Ws" title="Agentic Playbooks: ajan işi her seferinde aynı şekilde yapıyor ve bunu kanıtlıyor" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

İşte hazır gelen review playbook'u. Bu kısaltılmış bir sürüm: dört daldan ikisini bıraktım, prompt'ları ve parametreleri çıkardım. Dosyanın tamamı GitHub'da: [apb-code-review/playbook.yaml](https://github.com/itechmeat/agentic-playbooks/blob/main/bundled/playbooks/apb-code-review/playbook.yaml).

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
  # review_correctness ve review_tests de aynı şekilde kurulu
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

![apb-code-review playbook'u: adayı sabitle, review ve kontrollerden oluşan dört paralel dal, ortak rapor](./review-graph.png)

Genellikle ajana sadece “şu PR'ın review'unu yap” yazıyorum, ajan da uygun playbook'u MCP üzerinden kendisi buluyor.

### “Bitti”, kontroller geçti demek

APB bir adımı, ajan öyle dediği için değil, ancak playbook'ta adı geçen kontroller geçtiğinde tamamlanmış sayıyor. Bunun ne kadar güçlü bir garanti olduğu kontrollerin kendisine bağlı.

Yukarıdaki örnekte reviewer'ın zorunlu alanları `role` ve `findings`: bunları döndürmezse adım sayılmıyor. Ama bu, review'un kalitesini değil cevabın biçimini kontrol ediyor; boş bir bulgu listesi de bu kontrolden geçer. Bu yüzden bu playbook'un başarılı bir run'ı “review yapıldı ve rapor toplandı” demek, “merge edilebilir” demek değil; açıklamasında da bu açıkça yazıyor. Daha güçlü bir kontrol bir script olabilir: testler, bir linter, çıkış kodu olan herhangi bir şey.

![Tek bir adıma ne oluyor: ajan adımı yapıyor, kontroller, adım sayılıyor ya da tekrarlanıyor, denemeler bitince - run durduruluyor](./step-life.png)

### Profiller ve fallback'ler

Farklı node'lara farklı yürütücü profilleri verebilirsiniz: ajan, model ve fallback'ler. İşte projemden gerçek bir geliştirici profili:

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

Claude'un kotası biterse adımı GLM devralıyor. Hepsi biterse run duraklıyor ve kotanın geri gelip gelmediğini daha sonra kendisi kontrol ediyor. Bu, zaten sahip olduğunuz aboneliklerle ya da API üzerinden çalışıyor.

### Run çökmelere karşı dayanıklı

- Bir çökmeden, biten kotadan ya da yeniden başlatmadan sonra `apb resume` run'ı kaldığı adımdan sürdürüyor. Tamamlanmış adımlar yeniden çalıştırılmıyor.
- “Bir kez gönder” olarak işaretlenmiş bir konektör üzerinden giden bir e-posta ya da push ikinci kez gitmiyor. APB gidip gitmediğini anlayamazsa, yeniden göndermek yerine size soruyor.
- `human_review` adımı run'ı duraklatıyor ve kararınızı ajanla sohbette, terminalde ya da dashboard'da bekliyor.
- Başlatmadan önce aynı playbook'un geçmiş run'larına göre tahmini maliyeti görebilirsiniz.

### Playbook'lar kendilerini onarıyor

Playbook'lar baştan self-improvement için tasarlandı ve çalıştıkça kendilerini iyileştirebiliyor: bir run'ı süpervizör ajan izleyebiliyor. Bir adım bir soruna takıldığında süpervizör onu yalnızca yeniden başlatmak ya da başka bir profile devretmekle kalmıyor, playbook'un kendisini de düzeltebiliyor - doğrudan mevcut run'da ya da sonrakiler için.

Sonraki run'lar için yapılan düzeltme bir aday oluyor: bir sonraki başlatma zaten yeni sürümle çalışıyor. Başarılı olursa bu sürüm ana sürüm oluyor. Başarısız olursa APB öncekine dönüyor.

### Sadece kod için değil

APB'yi çoğunlukla geliştirme için kullandım, ama bu tür senaryolarla sınırlı değil: ajanlarla otomatikleştirilebilen her şey bir playbook olarak hayata geçirilebilir.

Geçenlerde havalimanında otururken oğlumun üniversiteyi kazandığını öğrendim ve ona bir daire bulmamız gerekiyordu. Vaktim vardı. Bir saat içinde, telefondan ve kötü bir internet bağlantısıyla, Claude Code'dan o şehirdeki üç büyük emlak ilan sitesi için parser içeren bir playbook yazmasını istedim. Her beş dakikada bir bizim filtrelerimize uyan yeni ilanları arıyordu ve her şey bir bot aracılığıyla Telegram kanalına derli toplu bir şekilde düşüyordu, üniversiteye toplu taşımayla ulaşım süresi de dahil.

APB konektörleri (bazıları hazır geliyor, ama kendinizinkileri de yazabilirsiniz) ve MCP ile çalışmayı destekliyor. Yani bu, müşterilerle ve CRM ile çalışmak da olabilir, bir şirket açısından yasa değişikliklerinin her gün kontrol edilmesi de, aklınıza gelen başka herhangi bir şey de.

## Birlikte nasıl çalışıyorlar

APB, sizin de kullandığınız aynı Claude Code ve Codex'i çalıştırıyor. Ajana Open Second Brain bağlıysa, bir playbook node'u normal bir oturumla aynı kural özetini alabiliyor ve aynı şekilde bir düzeltme kaydedebiliyor.

Open Second Brain sizinle ve projelerinizle ilgili şeyleri tüm ajanlar için hatırlıyor. APB ise belirli bir işin nasıl yapıldığını hatırlıyor.

![Agentic Playbooks ve Open Second Brain ajanın içinde buluşuyor: playbook adımı başlarken kural özetini alıyor ve belleğe bir düzeltme yazıyor](./together.png)

## Bunun işe yaramayacağı yerler

Baştan söyleyeyim, bu araçlar neyi yapamıyor ve muhtemelen kimin onlara ihtiyacı yok:

- **Bir playbook nadiren ilk seferde tutuyor.** İlk run'lar genellikle bir adımın planladığınız gibi tarif edilmediğini gösteriyor ve onu düzeltmeniz gerekiyor. Ama ajan bunu genellikle sorunsuz hallediyor.
- **Kontroller hataları yakalıyor, ama ajanlar yine de hata yapıyor.** Kontrol zayıfsa “bitti” yine “ajan öyle dedi” demek oluyor.
- **Bellek de yanlış şeyi hatırlayabilir.** Eşik, deneme süresi ve elle düzeltme bu riski azaltıyor, ama ortadan kaldırmıyor.
- **Bu, token tasarrufu sağlamıyor.** Üç reviewer bir tanesinden pahalı. Tasarruf edilen şey sizin dikkatiniz.
- **Platformlar.** APB macOS ve Linux'ta yerel olarak çalışıyor, Windows'ta - WSL2 üzerinden; adımlar için sandbox ise yalnızca Linux'ta var.
- **Tek bir makinede tek bir ajanınız varsa** ve AGENTS.md ile skill'ler size yetiyorsa - işi karmaşıklaştırmayın. Tek seferlik bir görev için de playbook gerekmez: playbook rutin işlerde kendini amorti ediyor.

## Güvenlik ne durumda

İki araç da sizin bilgisayarınızda ya da örneğin bir VPS'te, hesap ve bulut servisi olmadan çalışıyor. Hiçbirinde telemetri yok - kullanım istatistiklerini hiçbir yere göndermiyorlar.

Dışarı gidebilecek tek şey APB'nin kendisindeki bir hatanın raporu. Geri bildirime onay verdiyseniz (`apb init` bunu bir kez soruyor), run'ı izleyen ajan sizin hesabınızdan [GitHub'da bir issue](https://github.com/itechmeat/agentic-playbooks/issues) açıyor; gizli bilgiler ve prompt'larınız olmadan.

Open Second Brain kayıtları sizde saklanıyor. Ama ajan kural özetini bağlamın geri kalanıyla birlikte alıyor ve bulut bir model üzerinde çalışıyorsa özet sağlayıcıya gidiyor. Bu yüzden genel kural: gizli bilgileri belleğe yazmamak daha iyi.

Playbook'lar paylaşılabiliyor. Playbook'lardaki ajanlar ve script'ler sizin yetkilerinizle çalışıyor, bu yüzden başkasının playbook'unu çalıştırmadan önce, başkasının kodunu okur gibi okumakta fayda var. Ücretli API işi varsayılan olarak yalnızca sizin onayınızla başlıyor, yalıtım gerektiren adımlar ise Linux'ta bir sandbox içinde, isterseniz ağ erişimi olmadan da çalışıyor.

## Nasıl denenir

İki proje de GitHub'da, README'lerinde kısa ve ayrıntılı kurulum talimatları var:

- Open Second Brain: [github.com/itechmeat/open-second-brain](https://github.com/itechmeat/open-second-brain) (MIT)
- Agentic Playbooks: [github.com/itechmeat/agentic-playbooks](https://github.com/itechmeat/agentic-playbooks) (Apache 2.0)

Ama kurulumu ajanınıza bırakmak daha kolay. Bu prompt iki aracı da kuruyor:

```text
Bu makineye iki aracı sırayla kur.
1. Open Second Brain, ajanlar için ortak bellek. Şu adresteki "Agent setup" prosedürünü izle: https://raw.githubusercontent.com/itechmeat/open-second-brain/main/llms.txt
2. Bellek çalışmaya başlayınca, bu proje için Agentic Playbooks (APB). Şu adresteki kurulum prosedürünü izle: https://raw.githubusercontent.com/itechmeat/agentic-playbooks/main/llms.txt
3. APB run'larındaki ajanlar da belleği görsün: belleğe ihtiyaç duyan APB profillerinde environment: full ayarla.
```

## Sonuç

Benim için ana çıkarım şu: “ajan unuttu” ve “ajan her şeyi yapmadı” - bunlar iki farklı sorun ve tek başına AGENTS.md ile çözülmüyorlar. Onları bellek ve eller olarak ikiye ayırdım ve bu aylar boyunca iki araç da çalıştıkları sürece fark etmediğim bir şeye dönüştü.

Bug raporlarına ve eleştirilere sevinirim - iki repository'de de issue'lar açık. Bu tür sorunları sizin nasıl çözdüğünüzü de merak ediyorum: farklı ajanlar arasında bağlamı kim ve nasıl taşıyor, tekrarlanan bir işin eksiksiz yapıldığını kim kontrol ediyor. Kendi yaklaşımınız ya da benzer bir aracınız varsa, bana [X](https://x.com/techmeat) üzerinden anlatın.
