module.exports = ({ t, root, link, linkedin, page }) => {
  const items = require("./solutions.json");
  const groups = [
    t("Data & documents", "Veri ve belge"),
    t("Buying & sales", "Satın alma ve satış"),
    t("Retail", "Perakende"),
    t("Operations", "Operasyon"),
  ];
  const title = t("Business solutions", "Kurumsal Çözümler");
  const intro = t(
    "I build tools for retail planning, document review and operations around the way your team works.",
    "Perakende planlama, belge işleme, veri analizi ve operasyon otomasyonu için işletmenize özel yazılım geliştiriyorum.",
  );
  const label = t("Pilot version", "Pilot sürüm");
  const demo = t("Request a demo", "Demo talep et");
  const steps = [
    [
      "excel-map",
      t("1. Map", "1. Eşleştir"),
      t(
        "The second row contains the headers. The pilot recognizes six columns and preserves leading zeros in store codes.",
        "Başlıklar ikinci satırda. Pilot altı kolonu tanıyor ve mağaza kodlarının başındaki sıfırları koruyor.",
      ),
    ],
    [
      "excel",
      t("2. Review", "2. Düzelt"),
      t(
        "Three of six rows need attention. Review a duplicate pair, a reversed week range and an invalid quantity.",
        "Altı satırın üçünde sorun var. İki satır aynı. Diğerinde hafta sırası ters ve adet hatalı.",
      ),
    ],
    [
      "excel-approved",
      t("3. Approve", "3. Onayla"),
      t(
        "After removing one duplicate and correcting the week range and quantity, a second user approves five rows for the local target table.",
        "Bir kopya kaldırıldı. Hafta sırası ve adet düzeltildi. İkinci kullanıcı beş satırın yerel hedef tabloya aktarımını onayladı.",
      ),
    ],
  ];
  const tour =
    '<div class="actions">' +
    steps
      .map(
        ([file, label, caption], i) =>
          '<button data-slide="' +
          file +
          '" data-caption="' +
          caption +
          '" aria-pressed="' +
          (i === 0) +
          '">' +
          label +
          "</button>",
      )
      .join("") +
    '</div><p id="caption" role="status">' +
    steps[0][2] +
    "</p>";
  const guide = link(
    root + "solutions/excelpilot/",
    t("How ExcelPilot works →", "ExcelPilot nasıl çalışır? →"),
  );
  const cards = items
    .map(
      ([id, name, group, en, tr, example, ornek], i) => `
<div class="product" data-group="${group}" id="pilot-${id}">
<small>${groups[group]}</small>
<h3>${name}</h3><p>${t(en, tr)}</p>
${id === "excel" ? guide : ""}<div class="bottom"><b>${label}</b><button data-detail="${id}">${t("See example", "Örneği gör")} ↗</button></div>
<template><h2>${name}</h2><p>${t(example, ornek)}</p>
<p class="fine">${t("Synthetic data · Turkish pilot screen · Open image to zoom", "Sentetik veri · Büyütmek için görsele dokunun")}</p>
${id === "excel" ? guide + tour : ""}<a href="/showcase/${id === "excel" ? "excel-map" : id}.png" target="_blank" rel="noopener"><img alt="${name} · ${t("Sample output", "Örnek çıktı")}" src="/showcase/${id === "excel" ? "excel-map" : id}.png"></a>
<button class="primary" data-request="${name}">${demo}</button></template>
</div>`,
    )
    .join("");
  const faq = [
    [
      t("How can I try it?", "Ürünü nasıl deneyebilirim?"),
      t(
        "Open a sample to inspect a recorded result. Request a guided demo to try an anonymized workflow. All twelve products are pilots.",
        "Örnekleri açarak pilot ekranlarından alınan kayıtları inceleyin. Anonim bir iş akışını birlikte denemek için demo talep edin. On iki ürün de pilot aşamasında.",
      ),
    ],
    [
      t("Which integrations are ready?", "Hangi entegrasyonlar hazır?"),
      t(
        "Depending on the pilot, inputs include Excel, CSV, selected XML fields, PDF text and images with local OCR. Reports support Excel, PDF and JSON. Direct ERP and CRM connections require separate work.",
        "Ürüne göre Excel, CSV, belirli XML alanları, metin içeren PDF ve yerel OCR ile görsel okuma desteklenir. Raporlarda Excel, PDF ve JSON seçenekleri bulunur. Doğrudan ERP ve CRM bağlantıları ayrıca geliştirilir.",
      ),
    ],
    [
      t("Can we run it on site?", "Şirket içinde çalışabilir mi?"),
      t(
        "The pilot can run locally on a workstation or in a container. Network access, identity and backup requirements are reviewed before deployment.",
        "Pilot tek bilgisayarda veya konteynerde yerel olarak çalışabilir. Kurulumdan önce ağ erişimi, kimlik yönetimi ve yedekleme ihtiyaçlarını değerlendiririz.",
      ),
    ],
    [
      t("Where is our data stored?", "Veriler nerede saklanır?"),
      t(
        "This page has no document upload. Guided demos use synthetic or anonymized examples. Persistent pilots store submitted fields and review history in the local database. We agree on retention before the pilot.",
        "Bu sayfada dosya yüklenmez. Tanıtımda sentetik veya anonim örnekler kullanılır. Kalıcı pilotta analiz alanları ve karar geçmişi yerel veritabanında tutulur. Saklama süresini pilot öncesinde belirleriz.",
      ),
    ],
    [
      t("What about support?", "Teknik destek nasıl ilerler?"),
      t(
        "We agree on training, support channels, response times and integration scope before the pilot.",
        "Eğitimi, destek kanalını, yanıt süresini ve entegrasyon kapsamını pilot öncesinde birlikte belirleriz.",
      ),
    ],
  ];
  page(
    root + "solutions/",
    title,
    intro,
    `
<div class="solutions">
<section class="launch">
<div><small>Mehmet Özlü　/　${title}</small><h1>${t("Turn business data into decisions.", "Şirketinizin verilerini iş sonuçlarına dönüştürün.")}</h1>
<p>${intro}</p><div class="actions">${link("#products", t("Explore 12 pilots", "12 pilotu incele"), "primary")}${link("#request", demo, "light")}</div></div>
<div class="sample"><div><b>01　/　ExcelPilot</b><small>${t("Sample", "Örnek")}</small></div><button data-detail="excel"><img src="/showcase/excel.png" alt="${t("Open ExcelPilot sample", "ExcelPilot örneğini aç")}"></button><p>${guide}</p></div>
</section>
<section id="desikontrol"><small>${t("LIVE DEMO · TURKISH","CANLI DEMO · E-TİCARET")}</small>
<h2>DesiKontrol</h2>
<p>${t("Check shipping invoices against your rate card in your browser. Export charges worth reviewing. Free demo, optional monthly review service at TRY 499 per month.", "Kargo faturalarını kendi tarifenle tarayıcıda karşılaştır. İncelenecek gönderileri CSV olarak indir. Demo ücretsiz. İsteğe bağlı aylık inceleme desteği 499 TL.")}</p>
<div class="actions">${link("https://desikontrol-ozlu.candyladybird1024.chatgpt.site/",t("Check an invoice","Fatura kontrolünü dene"),"primary")}</div></section>
<section id="products"><small>CoreSuite　 /　 01–12</small><h2>${t("Where does work slow down?", "Hangi işi kolaylaştıralım?")}</h2>
<p>${t("The examples are screenshots of private pilots using synthetic data.", "Örnekler, özel pilot uygulamalardan sentetik verilerle alınmış ekran görüntüleridir.")}</p>
<div class="actions"><button data-category="-1" aria-pressed="true">${t("All", "Tümü")}</button>${groups.map((g, i) => '<button data-category="' + i + '" aria-pressed="false">' + g + "</button>").join("")}</div>
<div class="products">${cards}</div></section>
<dialog id="example" aria-label="${t("Pilot example", "Pilot örneği")}"><button id="dismiss">${t("Close", "Kapat")} ×</button><div id="detail"></div></dialog>
<section><h2>${t("How we work", "Nasıl çalışıyoruz?")}</h2>
<div class="products">${[
      [
        t("01 / Discovery", "01 / Keşif"),
        t(
          "Choose one recurring task and record the current effort and error types.",
          "Tekrarlanan bir işi seçip mevcut süreyi ve hata türlerini kaydederiz.",
        ),
      ],
      [
        t("02 / Pilot", "02 / Pilot"),
        t(
          "Use an anonymized sample to agree on validation rules and review points.",
          "Anonim örneklerle doğrulama kurallarını ve onay adımlarını birlikte sınarız.",
        ),
      ],
      [
        t("03 / Review", "03 / Değerlendirme"),
        t(
          "Compare completion time, false alerts and accepted records before discussing rollout.",
          "Tamamlama süresini, yanlış uyarıları ve kabul edilen kayıtları karşılaştırıp kurulum kararını veririz.",
        ),
      ],
    ]
      .map(([h, p]) => "<div><h3>" + h + "</h3><p>" + p + "</p></div>")
      .join("")}</div></section>
<section><h2>${t("Common questions", "Sıkça sorulan sorular")}</h2>${faq.map(([q, a]) => "<details><summary>" + q + "</summary><p>" + a + "</p></details>").join("")}</section>
<section id="request"><small>${t("Guided demo", "Rehberli demo")}</small><h2>${demo}</h2><p>${t("Prepare a short message, then send it yourself via LinkedIn. Please omit confidential information.", "Kısa bir mesaj hazırlayın, ardından LinkedIn üzerinden kendiniz gönderin. Lütfen gizli bilgi eklemeyin.")}</p>
<form id="brief"><label>${t("Product", "Ürün")}<select id="product">${items.map((a) => "<option>" + a[1] + "</option>").join("")}</select></label><label>${t("Your process", "İş süreciniz")}<input id="need" maxlength="400" required placeholder="${t("Weekly stock upload", "Haftalık stok aktarımı")}"></label><button class="primary">${t("Draft message", "Mesajı hazırla")}</button></form>
<div id="draft" hidden><textarea aria-label="${t("Message", "Mesaj")}" rows="4"></textarea><div class="actions"><button id="copyBrief">${t("Copy", "Kopyala")}</button>${link(linkedin, t("Open LinkedIn ↗", "LinkedIn’i aç ↗"), "primary")}</div></div></section>
</div><script src="/solutions.js" defer></script>`,
  );
};
