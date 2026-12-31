module.exports = function receipt({t, path, root, page, link, project, text, title}) {
  const note = root + "blog/fis-defteri/";
  const product = path("fis-defteri");
  const tr = t(false,true);
  const copy = (i) => text(project,i);
  const name = project[1];
  const sample = `<section id="demo" aria-labelledby="try-title">
    <small>${t("Interactive example · fictional purchases","Etkileşimli örnek · kurgusal alışveriş")}</small>
    <h2 id="try-title">${t("Can you spot the missing lira?","Eksik bir lirayı bulabilir misin?")}</h2>
    <p>${copy(8)}</p>
    <div class="receipt-grid">
      <div class="receipt-paper">
        <strong>DENEME MARKET</strong>
        <div><span>SÜT${tr?"":" · Milk"}</span><b>32,50</b></div>
        <div><span>EKMEK${tr?"":" · Bread"}</span><b>15,00</b></div>
        <div><span>TOPLAM${tr?"":" · Total"}</span><b>47,50 TL</b></div>
        <i aria-hidden="true"></i>
      </div>
      <div class="receipt-check">
        <h3>${t("Check the prices","Tutarları kontrol et")}</h3>
        <noscript>${t("Enable JavaScript to try the price check.","Fiyat kontrolünü denemek için JavaScript’i aç.")}</noscript>
        <form id="receipt-form" hidden>
          <label>${t("Milk","Süt")} (₺)<input name="milk" value="31,50" autocomplete="off" inputmode="decimal" maxlength="8"></label>
          <label>${t("Bread","Ekmek")} (₺)<input name="bread" value="15,00" autocomplete="off" inputmode="decimal" maxlength="8"></label>
          <output id="receipt-check" aria-live="polite"></output>
          <div class="actions"><button class="primary" type="submit" disabled>${t("Add to sample month","Örnek aya ekle")}</button><button type="reset">${t("Reset","Sıfırla")}</button></div>
        </form>
        <div class="receipt-total"><span>${t("Sample month","Örnek ay")}</span><strong id="receipt-month">${tr?"₺1.249,50":"TRY 1,249.50"}</strong></div>
        <p id="receipt-detail">${t("The month starts with one electricity bill.","Ay başında yalnızca elektrik faturası var.")}</p>
      </div>
    </div>
    <p class="fine">${t("This example simulates a reading error. It runs in this tab without uploading images or saving expenses.","Bu örnek bir okuma hatasını canlandırır. Yalnızca bu sekmede çalışır. Fotoğraf yüklemez ve gider kaydetmez.")}</p>
  </section>`;
  page(product,name,copy(6),`
    <div class="case receipt-intro">
      <small>${t("Personal finance · Full-stack application","Kişisel finans · Web uygulaması")}</small>
      <h1>${name}</h1><p>${copy(6)}</p>
      <div class="actions">${link("#demo",t("Try the receipt","Örnek fişi dene"),"primary")}${link(note,title)}</div>
    </div>
    ${sample}
    <section><h2>${t("What did I spend on milk?","Bu ay süte ne kadar verdim?")}</h2>
    <p>${t("A bank statement gives you the grocery bill. I wanted to see the items inside it. I built a product search that adds only matching lines. Here, milk costs ₺32.50 even though the receipt totals ₺47.50.","Banka hareketlerinde markete ödediğim tutarı görüyorum. Süte ne kadar verdiğimi bulmak içinse fişleri tek tek okumam gerekiyordu. Bu yüzden ürün aramasını ekledim. Örnekte fiş 47,50 TL tutsa da “Ürün ve hizmetler” sekmesinde süt aradığımda yalnızca 32,50 TL hesaba giriyor.")}</p>
    <figure class="receipt-shot"><img loading="lazy" src="/fis-defteri.png" width="1366" height="900" alt="${t("Monthly view showing electricity and groceries for a total of 1,297 lira","Elektrik ve market giderlerini toplam 1.297 TL olarak gösteren aylık ekran")}"><figcaption>${t("Screenshot of the Turkish application with test data.","Uygulamanın örnek kayıtlarla alınmış ekran görüntüsü.")}</figcaption></figure></section>
    <section><h2>${t("How I built it","Nasıl geliştirdim?")}</h2>
      <p>${copy(10)}</p>
      <p>${t("I used React and TypeScript for the interface, Cloudflare Workers for the API and D1 for expenses. The owner can choose to keep a photo in R2. Each operation checks the signed-in account.","Arayüzü React ve TypeScript ile yazdım. İstekleri Cloudflare Workers üzerinde işliyorum. Harcamaları D1 veritabanında, kullanıcı saklamayı seçerse fotoğrafı R2 dosya deposunda tutuyorum. Her işlemde oturum açan hesabı kontrol ediyorum.")}</p>
      ${link(note,t("Read about the checks and tests","Kontrolleri ve testleri incele"),"primary")}
      <details><summary>${t("Private app access","Özel uygulamaya erişim")}</summary><p>${t("Only the owner can sign in to the live expense tracker. The example above is open to everyone.","Canlı gider defterine yalnızca hesap sahibi giriş yapabilir. Yukarıdaki örnek herkese açık.")}</p>
      ${link("https://fis-defteri-ozlu.candyladybird1024.chatgpt.site/",t("Owner sign-in","Hesap sahibi girişi"))}</details>
    </section>`,project);
};