module.exports = ({
  t,
  root,
  path,
  gh,
  link,
  table,
  ev,
  fmt,
  pct,
  page,
  ext,
}) => {
  const { before, after, reader } = ev("audit"),
    ab = ev("ablation"),
    u = ev("uci");
  const block = (title, body) =>
    "<section><h2>" + title + "</h2>" + body + "</section>";
  const p = (x) => "<p>" + x + "</p>";
  const study = require("./study.cjs")(t, table, fmt, ev, link, ext.live, gh);
  const forecast = block(
    t(
      "Real transactions · UCI Online Retail",
      "Gerçek satışlar · UCI Online Retail",
    ),
    p(
      t(
        "Top 100 items selected on the first 40 weeks. Twelve expanding-window, one-week forecasts. 1,200 item-weeks. Recorded sales are a proxy for demand.",
        "İlk 40 haftanın en yüksek hacimli 100 ürünü seçildi. Her seferinde geçmişe bir hafta eklenerek 12 ayrı haftaya tahmin yapıldı. 1.200 ürün-hafta ölçüldü. Kayıtlı satış, talebin yaklaşık göstergesidir.",
      ),
    ) +
      table(
        [t("Method", "Yöntem"), "MAE", "WAPE"],
        Object.entries(u.scores).map(([m, r]) => [
          {
            last: t("Last week", "Son hafta"),
            mean4: t("Four-week average", "Dört haftalık ortalama"),
            lightgbm: "LightGBM",
          }[m],
          fmt(r.mae),
          pct(r.wape),
        ]),
      ) +
      p(
        t(
          "The advantage over a moving average is just 0.31 percentage points of WAPE. This is a separate horizon from the simulated 12-step experiment.",
          "Hareketli ortalamaya göre WAPE farkı yalnızca 0,31 yüzde puanı. Bu deney sentetik 12 adımlık tahminden farklı bir ufku ölçüyor.",
        ),
      ) +
      link(u.source, "Chen · UCI · CC BY 4.0") +
      " · " +
      link(gh + "retail-demand-forecasting/blob/main/uci.py", "Python"),
  );
  const sql = block(
    t("Mercek · 200 Turkish inputs", "Mercek · 200 Türkçe girdi"),
    p(
      t(
        "145 report results checked against Python aggregates, 20 conversations, 35 expected refusals. The second run follows error analysis on the same templates.",
        "145 raporun sonuçları Python toplamlarıyla karşılaştırıldı. Ayrıca 20 konuşma ve reddedilmesi gereken 35 istek sınandı. İkinci koşu aynı kalıplardaki hatalar incelendikten sonra yapıldı.",
      ),
    ) +
      table(
        [
          t("Group", "Grup"),
          t("First run", "İlk koşu"),
          t("Regression", "Düzeltme sonrası"),
        ],
        Object.keys(after).map((k, i) => [
          t(
            k,
            [
              "Basit",
              "Gruplama",
              "Takvim",
              "Tablo birleştirme",
              "Karşılaştırma",
              "Belirsiz",
              "Bağlam",
              "Desteklenmeyen",
            ][i],
          ),
          before[k].join("/"),
          after[k].join("/"),
        ]),
      ) +
      p(
        t(
          "Store synonyms lifted result checks from 118/145 to 135/145. Ten year-specific requests remain unsupported. Not a free-form SQL accuracy score.",
          "Şube ve satış noktası eş anlamlılarıyla sonuç kontrolü 118/145’ten 135/145’e çıktı. Yıl içeren 10 istek hâlâ desteklenmiyor. Bu puan serbest SQL üretme doğruluğu değildir.",
        ),
      ) +
      link(
        gh + "intelligent-sql-assistant/blob/main/ai/challenge.py",
        "Python",
      ),
  );
  const readerBlock = block(
    "Atlas · SmolLM2-135M",
    p(
      t(
        "The frozen reader chose between three rotated passages or abstention. It selected the right source 22 times out of 100, abstained 27 times and rejected just 1 of 10 extra unrelated controls. Keep the first retrieved passage as default.",
        "Sabit model sırası döndürülmüş üç metin arasından seçim yaptı veya yanıt vermedi. 100 soruda 22 doğru seçim, 27 boş yanıt çıktı. İlgisiz 10 ek örnekten yalnızca biri reddedildi. Bu nedenle ilk arama sonucu varsayılan olarak kaldı.",
      ),
    ) +
      p(
        "p95 " +
          fmt(reader.p95_ms) +
          " ms · CPU · " +
          fmt(reader.input_tokens) +
          t(
            " input tokens · excludes retrieval",
            " girdi tokenı · arama hariç",
          ),
      ) +
      link(
        gh + "enterprise-rag-assistant/blob/main/ai/READER.md",
        t("Protocol", "Yöntem"),
      ),
  );
  const article = t(
    "Why 92% Recall@3 only yielded 80 correct first answers",
    "Recall@3 %92 iken neden yalnızca 80 doğru ilk yanıt aldım?",
  );
  page(
    root + "blog/atlas-reader/",
    article,
    article,
    "<h1>" +
      article +
      "</h1>" +
      p(
        t(
          "One hundred synthetic questions have one relevant passage each. A top-three hit counts even when the correct passage is second or third. The interface returns the first passage.",
          "100 sentetik sorunun her birinde bir doğru kaynak var. Kaynak ikinci veya üçüncü sıradaysa Recall@3 bunu başarı sayıyor. Arayüz ise ilk metni gösteriyor.",
        ),
      ) +
      p(
        t(
          "For 80 questions the first text contains the target fact, in 12 more the right text is lower in the top three, and eight miss entirely. Reranking the same candidates has a ceiling of 92 here.",
          "80 soruda ilk metin hedef bilgiyi içeriyor. 12 soruda doğru kaynak ikinci veya üçüncü sırada. Sekiz soruda ilk üçte yok. Aynı adayları yeniden sıralayan kusursuz bir okuyucu bile bu kümede en fazla 92 doğru yanıt verebilir.",
        ),
      ) +
      ext.answers +
      readerBlock +
      p(
        t(
          "Next test: compare ordering strategies on fresh paraphrases and measure abstentions separately. This experiment does not measure generated-answer faithfulness.",
          "Sonraki deneyde yeni soru ifadeleriyle sıralama stratejilerini karşılaştırıp boş yanıtları ayrı ölçmek gerekir. Bu deney serbest üretilen metnin kaynağa sadakatini ölçmez.",
        ),
      ),
  );
  const design = block(
    t(
      "System design · proposed scaling path",
      "Sistem tasarımı · ölçekleme önerisi",
    ),
    p(
      t(
        "Design exercises, not measured capacity.",
        "Tasarım alıştırmaları. Kapasite iddiası içermez.",
      ),
    ) +
      [
        [
          "10.000 " + t("concurrent clients", "eş zamanlı istemci"),
          t(
            "Edge → bounded queue → workers. Benchmark burst size, queue age, p95 and 429 responses before sizing.",
            "Uç sunucu → sınırlı kuyruk → çalışanlar. Boyutlandırmadan önce ani yükü, kuyruk yaşını, p95 ve 429 yanıtlarını ölç.",
          ),
        ],
        [
          t("Model outage", "Model kesintisi"),
          t(
            "Timeout → circuit breaker → seasonal fallback. Mark the fallback and require review.",
            "Zaman aşımı → devre kesici → mevsimsel yedek. Yedek yöntem kullanıldığını işaretle, onay iste.",
          ),
        ],
        [
          t("Rollback", "Geri alma"),
          t(
            "Pin feature schema and model together. Compare against a frozen set, canary, then revert both on regression.",
            "Özellik şemasıyla modeli birlikte sürümle. Sabit veri üzerinde karşılaştır. Kısıtlı trafik denemesinde gerileme olursa ikisini birlikte geri al.",
          ),
        ],
        [
          t("Cost and scale", "Maliyet ve hacim"),
          t(
            "Partition by week → batch forecasts → merge by store. Limit request size and track compute per accepted plan.",
            "Haftaya göre böl → toplu tahmin → mağazaya göre birleştir. İstek boyutunu sınırla ve onaylanan plan başına işlem maliyetini izle.",
          ),
        ],
      ]
        .map(
          ([k, v]) =>
            "<details><summary>" + k + "</summary>" + p(v) + "</details>",
        )
        .join(""),
  );
  const nexus = block(
    "Nexus · " + t("Risk review prototype", "Risk değerlendirme prototipi"),
    link("/nexus/",t("Open the interactive Nexus planner ↗","Etkileşimli Nexus planlayıcısını aç ↗"),"primary") + p(
      t(
        "Replay of 12 independent Denge weeks at a weekly budget of 28,000 units. SQLite runs here. This uses a single supported scenario, not live agent orchestration.",
        "Haftada 28.000 adet bütçeyle 12 bağımsız Denge haftası yeniden oynatılır. SQLite bu tarayıcıda çalışır. Tek senaryo desteklenir. Ajanlar canlı olarak bağlı değildir.",
      ),
    ) +
      "<label>" +
      t("Planning question", "Planlama sorusu") +
      '<textarea rows="3" id="nxq">' +
      t(
        "Find stores at risk of sales loss over the next 12 weeks and review transfers.",
        "Önümüzdeki 12 haftada satış kaybı riski olan mağazaları bul ve transferleri incele.",
      ) +
      "</textarea></label><label>" +
      t("Cost per unit (₺)", "Birim maliyeti (₺)") +
      '<input id="nxrate" type="number" min="0" max="1000" step="0.01" required value="2"></label> <button id="nxrun" class="primary">' +
      t("Run", "Çalıştır") +
      '</button><p id="nxstate" role="status"></p><div class="scroll" id="nxdata"></div>' +
      p(
        t(
          "Choose a store number to review incoming transfers. Same-city surplus covers matching SKU gaps first. The remaining gap is forecast demand minus expected sales after allocation.",
          "Gelen transferleri görmek için mağaza numarasına tıkla. Şehir içindeki fazla stok önce aynı SKU ihtiyacını karşılar. Kalan açık, tahmini taleple dağıtım sonrası beklenen satış arasındaki farktır.",
        ),
      ) +
      '<h3 id="nxdetails"></h3><div id="nxlines"></div><button id="nxaccept" disabled>' +
      t("Review and export CSV", "Onayla ve CSV indir") +
      '</button><p id="nxdecision"></p><script defer src="/sql-asm.js"></script><script defer src="/nexus.js"></script>',
  );

  const play = root + "playground/";
  page(
    play,
    t("AI Playground", "Yapay zekâ atölyesi"),
    article,
    "<h1>" +
      t("AI Playground", "Yapay zekâ atölyesi") +
      '</h1><section><h2>' +
      t("Learning AI · Hands-on practice in Turkish", "Learning AI · Uygulayarak öğren") +
      '</h2><p>' + t("Test your JavaScript against edge cases, train a tiny Transformer on your text or design an agent that asks for approval.", "JavaScript çözümünü sınır durumlarıyla test et, kendi metninle küçük bir Transformer eğit veya onay isteyen bir stok ajanı tasarla.") +
      '</p><div class="actions">' +
      link("/learning-ai/#algoritma", t("Solve 12 challenges", "12 algoritma sorusu")) +
      link("/learning-ai/#dil-modeli", t("Train a language model", "Dil modeli eğit")) +
      link("/learning-ai/#ajan-kur", t("Build an agent", "Ajan oluştur")) +
      '</div></section><section class="studio"><small>36 · COMPUTER VISION / IoT / NLP / RL</small><h2>' +
      t("Application workshop · Turkish", "Uygulama Atölyesi") + '</h2><p>' +
      t("Try OCR on a synthetic plate, explore a simulated home or train a maze agent. City routes are illustrative.", "Örnek bir plakayı okut, sanal evi yönet veya bir ajana labirentten çıkmayı öğret. Şehir rotaları temsili verilerle hesaplanıyor.") +
      '</p><div class="actions">' +
      link("/atolye/",t("Explore 36 prototypes","36 prototipi incele")+" →","primary") +
      ["KeşfetTR","PlakaAI","YuvaAI","DeneyAI"].map(name=>link("/atolye/#"+encodeURIComponent(name),name)).join("") +
      '</div></section><div class="actions">' +
      [
        ["Atlas · RAG", path("atlas") + "#lab"],
        ["Mercek · SQL", path("mercek") + "#sqlLive"],
        ["Öngörü · LightGBM", path("ongoru") + "#lab"],
        ["Denge v2", ext.live + "/#studio"],
        ["Pusula · LangGraph", path("pusula") + "#lab"],
        [t("Gözcü · AI monitoring","Gözcü · Yapay zekâ izleme"), "/retail-ai-engineering/gozcu/?lang=" + root.slice(1,3)],
        [t("Chess","Satranç"), "/arcade/duo/?lang=" + root.slice(1,3)+"&game=chess"],
        [t("Two-player games","İki kişilik oyunlar"), "/arcade/duo/?lang=" + root.slice(1,3)],
      ]
        .map(([k, url]) => link(url, k))
        .join("") +
      "</div>" +
      block(
        t("Interview practice", "Mülakat provası"),
        p(
          t(
            "Answer aloud before revealing the evidence.",
            "Kanıtı açmadan önce cevabını yüksek sesle anlat.",
          ),
        ) +
          [
            [
              t(
                "Can you attribute 67.31% to the model alone?",
                "%67,31’i yalnızca modele yazabilir misin?",
              ),
              study,
            ],
            [
              t(
                "Why would you keep a moving average?",
                "Hareketli ortalamayı neden korursun?",
              ),
              forecast,
            ],
            [
              t(
                "Why is 190/200 not SQL accuracy?",
                "190/200 neden SQL doğruluğu değil?",
              ),
              sql,
            ],
            [
              article,
              link(
                root + "blog/atlas-reader/",
                t("Read the analysis", "Analizi aç"),
              ),
            ],
          ]
            .map(
              ([q, a]) =>
                "<details><summary>" + q + "</summary>" + a + "</details>",
            )
            .join(""),
      ) +
      nexus +
      design,
  );
  return { study, sql, forecast, readerBlock, play, article };
};
