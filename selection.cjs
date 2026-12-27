// Evidence paths are fixed to a revision when quoting a specific run.
module.exports = function showcase({
  t,
  root,
  gh,
  link,
  cv,
  linkedin,
  list,
  path,
  demo,
  atlas, ext, last, gain, pct, fmt,
}) {
  const items = [
    {
      id:"denge", name:"Denge", role:"Denge", stack:"LightGBM · Cloudflare D1",
      live:ext.live, details:ext.casePath, proof:ext.casePath+"#study",
      evidence:t("Experiment results","Deney sonuçları"),
      question:t("How should a warehouse split limited stock across 500 stores?", "Depodaki sınırlı stok 500 mağazaya nasıl dağıtılır?"),
      text:t("I forecast demand and moved surplus stock between stores in the same city. In a 52-week simulation, unmet demand fell by "+ext.gain+" compared with equal allocation.","Talebi tahmin edip aynı şehirdeki mağazalar arasında stok fazlasını aktardım. 52 haftalık simülasyonda talep açığı eşit dağıtıma göre "+ext.gain+" azaldı."),
      limit:t("Synthetic data. Both plans ship the same weekly quantity from the warehouse.","Sentetik veri. Her iki planda da depo her hafta aynı miktarı sevk ediyor."),
      flow:[[t("Baseline","Referans"),t("Equal split","Eşit dağıtım"),"500 "+t("stores","mağaza")],["Denge",t("Demand forecast","Talep tahmini"),"LightGBM"]]
    },
    {
      id: "atlas",
      role: t("AI search", "Arama"),
      stack: "Python · FastAPI · Qdrant",
      question: t(
        "Can employees find a policy using their own words?",
        "Çalışanlar bir prosedürü kendi sözleriyle bulabilir mi?",
      ),
      text: t(
        "I combined keyword and semantic search with character trigrams. On 100 synthetic queries, the right passage appeared in the top three 92 times, up from 58 with BM25 alone.",
        "Anahtar kelime ve anlam aramasına üç karakterlik dizilerle eşleştirme ekledim. 100 sentetik soruda doğru metnin ilk üçe girdiği soru sayısı 58’den 92’ye çıktı.",
      ),
      limit: t(
        "This measures retrieval on a fixed test set. Answer accuracy needs a separate test.",
        "Bu ölçüm belge aramasını kapsıyor. Üretilen yanıtın doğruluğu ayrıca sınanmalı.",
      ),
      proof: "/evidence/atlas.json",
      evidence: t("Test data", "Test verisi"),
      chart:
        '<div class="scores">' +
        Object.entries(atlas.report)
          .map(
            ([k, v]) =>
              "<div><span>" +
              k +
              '</span><div><i style="width:' +
              v.hits +
              '%"></i></div><b>' +
              v.hits +
              "</b></div>",
          )
          .join("") +
        "</div>",
    },
    {
      id: "ongoru",
      role: "Öngörü",
      stack: "LightGBM · MAE",
      question: t("How much did the forecast improve over a seasonal baseline?", "LightGBM tahmin hatasını ne kadar azalttı?"),
      text: t("LightGBM reduced mean absolute error (MAE) by "+pct(gain)+" against the seasonal baseline.", "LightGBM, mevsimsel yönteme göre ortalama mutlak hatayı (MAE) "+pct(gain)+" azalttı."),
      limit: t("Synthetic backtest over the final 12 weeks. The result describes this window only.", "Sentetik verinin son 12 haftasında yapılan geriye dönük test. Sonuç bu dönemle sınırlı."),
      proof: "/evidence/forecast.json",
      evidence: t("Test data","Test verisi"),
      flow: [
        [t("Seasonal baseline","Mevsimsel yöntem"),fmt(last.Seasonal.mae),t("units","adet")],
        ["LightGBM",fmt(last.LightGBM.mae),t("units","adet")],
      ],
    },
    {
      id: "kovan-agents",
      role: t("Agents", "Ajanlar"),
      stack: "TypeScript · Web Workers",
      question: t(
        "What happens when the fastest route closes?",
        "En hızlı rota kapanınca ne olur?",
      ),
      text: t(
        "I built five agents that exchange proposals and can reject a plan that breaks a constraint. In the festival simulation, a closed lane added three minutes and saved 21 credits.",
        "Mesajlaşarak teklif üreten ve kurallara uymayan planları reddeden beş ajan tasarladım. Festival senaryosunda bir geçit kapanınca yeni rota üç dakika uzadı ve maliyet 21 kredi azaldı.",
      ),
      limit: t(
        "Deterministic rules drive all 100 fictional missions. A language model is not involved.",
        "100 kurgusal görevde kararları kurallar belirliyor. Dil modeli kullanılmıyor.",
      ),
      proof: gh + "kovan-agents/blob/637aa97/docs/benchmark.json",
      evidence: t("300 simulated runs", "300 simülasyon"),
      flow: [
        [
          t("Initial route", "İlk rota"),
          "58 " + t("min", "dk"),
          "181 " + t("credits", "kredi"),
        ],
        [
          t("Replanned", "Yeni rota"),
          "61 " + t("min", "dk"),
          "160 " + t("credits", "kredi"),
        ],
      ],
    },
    {
      id: "orderflow",
      role: ".NET",
      stack: "C# · ASP.NET Core · REST",
      question: t(
        "Can an order retry deduct stock twice?",
        "Tekrarlanan sipariş stoktan iki kez düşer mi?",
      ),
      text: t(
        "I used a stable request key and a process lock to protect reservations. In a concurrency test, 50 requests with the same key created one reservation. The other 49 received the saved result.",
        "Rezervasyonları istek anahtarı ve süreç kilidiyle korudum. Testte aynı anahtarla gelen 50 eşzamanlı istek tek rezervasyon oluşturdu. Diğer 49 istek kayıtlı sonucu aldı.",
      ),
      limit: t(
        "The lock covers a single process. Multiple instances need a shared transactional store.",
        "Kilit tek süreçte çalışıyor. Birden fazla sunucu için ortak bir veritabanında işlem güvencesi gerekir.",
      ),
      proof: gh + "orderflow-dotnet/blob/main/Program.cs#L1-L18",
      evidence: t("Concurrency test", "Eşzamanlılık testi"),
      flow: [
        [t("Created", "Oluşturuldu"), "HTTP 201", "1 ×"],
        [t("Replayed", "Tekrarlandı"), "HTTP 200", "49 ×"],
      ],
    },
    {
      id: "git-master",
      role: "Angular",
      stack: "Angular · D3.js · isomorphic-git",
      question: t(
        "How do you teach a rejected push without risking a real repository?",
        "Gerçek bir depoyu riske atmadan push hatası nasıl öğretilir?",
      ),
      text: t(
        "I built a Git playground with 40 lessons and 12 team scenarios. A learner can inspect a failed push, merge a teammate’s work and see the graph change. Exercises check the resulting repository state.",
        "40 ders ve 12 ekip senaryosu içeren bir Git atölyesi geliştirdim. Kullanıcı reddedilen push işlemini inceleyip iki dalı birleştirebiliyor. Alıştırmalar deponun son durumunu kontrol ediyor.",
      ),
      limit: t(
        "The browser writes Git objects locally. The remote and the teammate are simulated.",
        "Git nesneleri tarayıcıda oluşuyor. Uzak depo ve ekip arkadaşı simülasyonla temsil ediliyor.",
      ),
      proof: gh + "git-master/blob/b8b400e/tests/app.spec.ts",
      evidence: t("Browser tests", "Tarayıcı testleri"),
      flow: [
        ["git push", t("Rejected", "Reddedildi"), "01"],
        ["git pull", t("Merged", "Birleşti"), "02"],
        ["git push", t("Published", "Gönderildi"), "03"],
      ],
    },
  ].map((item) => {
    if(item.id==="denge") return item;
    const a = list.find((x) => x[0] === item.id);
    return { ...item, name: a[1], details: path(item.id), live: demo(a) };
  });
  const file =
    "/Mehmet-Ozlu-Projects-" + root.slice(1, 3).toUpperCase() + ".pdf";
  const intro = t("Building AI-powered products for retail, operations and enterprise decision-making.","Perakende, operasyon ve kurumsal karar süreçleri için yapay zekâ destekli ürünler geliştiriyorum.");
  const role = "Software Engineer | Applied AI & Intelligent Systems";
  const available = t(
    "Open to remote engineering roles",
    "Uzaktan çalışma fırsatlarına açığım",
  );
  const hero = `<div class="hero profile"><div class="intro"><small>${role}</small><h1>Mehmet Özlü<span>.</span></h1><p>${intro}</p><div class="availability">${available}</div>
 <div class="actions">${link(cv, t("View résumé", "Özgeçmiş"), "primary")}${link(linkedin, "LinkedIn ↗")}${link(gh, "GitHub ↗")}</div>
 <a class="sheet" href="${file}" download>${t("Selected work · One-page PDF", "Seçili projeler · Tek sayfalık PDF")} ↓</a></div>
 <div class="samples" id="selection"><div class="topics" aria-label="${t("Choose a focus", "İlgi alanı seç")}">${items.map((x, i) => '<a href="?focus=' + x.id + '" data-focus="' + x.id + '" ' + (!i ? 'aria-current="true"' : "") + ">" + x.role + "</a>").join("")}</div>
 <div aria-live="polite">${items
   .map(
     (
       x,
       i,
     ) => `<div class="proof" data-proof="${x.id}" ${i ? "hidden" : ""}><small>${x.name} · ${x.stack}</small><h2>${x.question}</h2>
 ${x.chart || '<div class="result-flow">' + x.flow.map(([a, b, c]) => "<div><span>" + a + "</span><b>" + b + "</b><b>" + c + "</b></div>").join("") + "</div>"}
 <p>${x.text}</p><div class="scope">${x.limit}</div><div class="proofLinks">${link(x.live, t("Try demo", "Demoyu dene") + " ↗", "try")}${link(x.details, t("Case study", "İnceleme"))}${link(x.proof, x.evidence + " ↗")}</div>
 </div>`,
   )
   .join("")}</div>
 <noscript><style>.topics{display:none}.samples .proof[hidden]{display:block;margin-top:28px}</style></noscript></div></div>`;
  return { hero, file, items, role, available, intro, linkedin, gh, cv };
};
