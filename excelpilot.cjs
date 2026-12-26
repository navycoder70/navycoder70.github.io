module.exports = ({ page, t, root, link }) => {
  const solutions = root + "solutions/";
  const request = link(
    solutions + "?product=excel#request",
    t("Request a guided demo", "Demo talep et"),
    "primary",
  );
  const steps = [
    [
      "excel-map",
      t("Match the columns", "Sütunları eşleştirin"),
      t(
        "A shop sends a weekly stock file with a title on the first row and English column names on the second. ExcelPilot suggests that “Store Code” means the shop and “Quantity” means the number of units. You can change either choice before continuing.",
        "Bir mağaza haftalık stok dosyasını gönderiyor. İlk satırda raporun adı, ikinci satırda İngilizce sütun başlıkları var. ExcelPilot “Store Code” için “Mağaza”, “Quantity” için “Adet” eşleştirmesini öneriyor. Siz doğru sayfayı ve başlık satırını seçip önerileri değiştirebilirsiniz.",
      ),
      t(
        "The code 001 stays 001. The preview includes an example value and the number of blank cells for each column.",
        "Örneğin 001 mağaza kodunun başındaki sıfırlar korunuyor. Önizlemede her sütun için bir örnek değer ve boş hücre sayısı görüyorsunuz.",
      ),
      t(
        "Six columns matched from row two",
        "İkinci satırdaki altı başlığın eşleştirilmesi",
      ),
    ],
    [
      "excel",
      t("Check only the flagged rows", "Sadece işaretlenen satırlara bakın"),
      t(
        "Rows 4 and 5 contain the same 55 units for the same shop, product and weeks. Both are highlighted so you can compare them. Once you confirm the duplication, you can remove the extra copy from the draft.",
        "4. ve 5. satırda aynı mağaza, aynı ürün ve aynı haftalar için 55 adet yazıyor. İki satır da işaretleniyor ki yan yana karşılaştırabilesiniz. Tekrar olduğunu doğrularsanız fazladan yazılan satırı taslaktan kaldırabilirsiniz.",
      ),
      t(
        "Row 6 starts in week 8 and ends in week 6. Its quantity is −2. The tool suggests swapping the weeks. In this example the planner checks the order and enters 25. The software cannot infer that number.",
        "6. satırda başlangıç haftası 8, bitiş haftası 6 ve adet −2. ExcelPilot haftaların yerini değiştirmeyi öneriyor. Doğru adedi ise sipariş kaydına bakarak siz giriyorsunuz. Bu örnekte planlamacı adedi 25 olarak doğruluyor.",
      ),
      t(
        "Rows 4, 5 and 6 flagged for review",
        "Kontrol edilmesi gereken 4, 5 ve 6. satırlar",
      ),
    ],
    [
      "excel-approved",
      t("Get a second review", "Başka bir yetkilinin onayını alın"),
      t(
        "After the corrections, five rows pass the checks. The person preparing the file cannot approve it. A second reviewer reads the results and records a decision with a note.",
        "Düzeltmelerden sonra beş satır kontrolden geçiyor. Dosyayı hazırlayan kişi kendi işlemini onaylayamıyor. İkinci bir yetkili sonuçları inceliyor, kararını gerekçesiyle kaydediyor.",
      ),
      t(
        "At approval, the pilot checks the local records again. If a conflict appears, it imports none of the batch. An administrator can reverse an approved batch later.",
        "Onay anında sistem, pilot uygulamada kayıtlı verileri tekrar kontrol ediyor. Bir satır bile çakışırsa o dosyadan hiçbir satır aktarılmıyor. Gerekirse yönetici daha sonra onaylanan aktarımın tamamını geri alabiliyor.",
      ),
      t(
        "Five rows approved for the demo database",
        "Demo veritabanına aktarımı onaylanan beş kayıt",
      ),
    ],
  ];
  const faqs = [
    [
      t("Do I need a sign-in key for the demo?", "Demoyu görmek için giriş anahtarı gerekiyor mu?"),
      t("You can explore every screen on this page without signing in. In a guided session, the local demo opens in the Planning role. We correct the file, then open a separate Review session to approve it. You can see which rows were imported and how to undo the batch. The temporary demo data is cleared when we close the demo server.", "Bu sayfadaki ekranları giriş yapmadan inceleyebilirsiniz. Bire bir görüşmede bilgisayardaki demo Planlama hesabıyla otomatik açılır. Dosyayı birlikte düzeltiriz. Ardından ayrı bir sekmede İnceleme hesabıyla kayıtları onaylarız. Hangi satırların aktarıldığını ve işlemin nasıl geri alınacağını gösteririz. Demo sunucusu kapatıldığında geçici veriler silinir.")
    ],
    [
      t("Who is it for?", "Kimler kullanabilir?"),
      t(
        "Retail planners, warehouse teams and distributors who regularly combine spreadsheets from different locations. The current pilot handles stock by shop, product and week.",
        "Farklı şubelerden düzenli olarak Excel dosyası alan mağaza planlama ekipleri, depolar ve distribütörler için tasarladım. Bu pilot mağaza, ürün ve hafta bazında stok kayıtlarına odaklanıyor.",
      ),
    ],
    [
      t("What can I upload?", "Hangi dosyalarla çalışıyor?"),
      t(
        "The private pilot accepts XLSX and CSV files up to 5 MB, 5,000 rows and 60 columns. It needs a store code, product code, start week and quantity. Save formulas as values first.",
        "Özel pilotta 5 MB, 5.000 kayıt ve 60 sütuna kadar XLSX ve CSV dosyaları kullanılabiliyor. Mağaza kodu, ürün kodu, başlangıç haftası ve adet gerekiyor. Formül içeren hücreleri önce değer olarak kaydedin.",
      ),
    ],
    [
      t("What can I customize?", "Kendi kurallarımı ekleyebilir miyim?"),
      t(
        "You can save column matches as a template, list valid stores and set quantity limits. The pilot understands specific Turkish phrases such as “Adet en az 5 olmalı.”",
        "Sütun eşleştirmelerini şablon olarak saklayabilir, geçerli mağaza kodlarını belirtebilirsiniz. “Adet en az 5 olmalı. Adet en fazla 500 olmalı.” gibi belirli Türkçe ifadelerle sınır koyabilirsiniz. Desteklenmeyen ifadeler için sistem uyarı verir.",
      ),
    ],
    [
      t("How does the software decide?", "ExcelPilot neye göre karar veriyor?"),
      t(
        "Column suggestions compare the header with known names. A percentage measures spelling similarity. The checks use explicit rules. People decide what to change and approve.",
        "Sistem sütun adlarını bildiği Türkçe ve İngilizce başlıklarla karşılaştırıyor. Örneğin %100 benzerlik, başlığın eşleştiğini gösteriyor. Sütundaki sayıların doğruluğunu garanti etmiyor. Kontroller tanımlı kurallara göre yapılıyor. Düzeltme ve onay kararı kullanıcıda kalıyor.",
      ),
    ],
    [
      t(
        "Does it update my company software?",
        "Şirketimin stok programına doğrudan yazar mı?",
      ),
      t(
        "The pilot writes to a local table. Excel reports include the checks and rows needing attention. Approved records can also be exported as PDF or JSON. Connecting to your company software is a separate integration.",
        "Pilot, onaylanan verileri kendi yerel tablosuna aktarıyor. Excel raporunda kontrol sonuçları ile düzeltilecek kayıtları ayrı sayfalarda görebilirsiniz. Onaylanan kayıtlar PDF veya JSON olarak da alınabiliyor. Şirketinizin kullandığı sisteme doğrudan bağlantı ayrıca geliştirilir.",
      ),
    ],
    [
      t(
        "Can I try this with my own file?",
        "Kendi dosyamla deneyebilir miyim?",
      ),
      t(
        "This public walkthrough uses synthetic data. In a guided session we can use an anonymized spreadsheet. The private pilot stores submitted rows and review history locally. Please keep customer data out of the request form.",
        "Bu sayfa örnek verilerle hazırlanmış bir tanıtım. Dosya yüklemeniz gerekmiyor. Görüşmede kişisel ve ticari bilgilerden arındırılmış bir örnekle çalışabiliriz. Özel pilot, analize gönderilen alanları ve karar geçmişini yerel veritabanında tutuyor. Talep formuna müşteri bilgisi eklemeyin.",
      ),
    ],
  ];
  page(
    solutions + "excelpilot/",
    t(
      "ExcelPilot · Check stock files before import",
      "ExcelPilot · Stok dosyalarını aktarmadan önce kontrol edin",
    ),
    t(
      "Follow a six-row example from column matching through duplicate review to approval.",
      "Altı satırlık örnek bir Excel dosyasında sütun eşleştirme, tekrarları bulma, düzeltme ve onay adımlarını inceleyin.",
    ),
    `
<div class="pilot-guide">
<div class="actions">${link(solutions, t("← Business solutions", "← Kurumsal çözümler"))}</div>
<section class="pilot-intro"><div><small>ExcelPilot　 /　 ${t("Pilot version", "Pilot sürüm")}</small>
<h1>${t("55 units or 110?", "55 adet mi, 110 adet mi?")}</h1>
<p>${t("A store ordered 55 units. Someone pasted the same row twice. A spreadsheet total now shows 110.", "Bir mağaza 55 adet ürün sipariş etti. Aynı satır Excel’e iki kez yapıştırılınca toplam 110 görünüyor.")}</p>
<p>${t("I built ExcelPilot to help teams catch repeated rows, invalid quantities and overlapping weeks before they import stock records.", "ExcelPilot’u, stok kayıtlarını sisteme aktarmadan önce böyle tekrarları, hatalı adetleri ve çakışan haftaları bulmak için geliştirdim.")}</p>
<div class="actions">${link("#steps", t("Follow the example ↓", "Örneği adım adım izle ↓"), "primary")}${link("#questions", t("Common questions", "Sık sorulan sorular"))}</div></div>
<div class="example-sheet"><small>${t("Example file · Store 002", "Örnek dosya · Mağaza 002")}</small>
<table><thead><tr>${t("Row|Product|Weeks|Units", "Satır|Ürün|Haftalar|Adet")
      .split("|")
      .map((h) => "<th>" + h + "</th>")
      .join(
        "",
      )}</tr></thead><tbody>${[4, 5].map((n) => "<tr><td>" + n + "</td><td>C-15</td><td>02–03</td><td>55</td></tr>").join("")}</tbody></table>
<details><summary>${t("What would you check?", "Hangi satırı silmeliyim?")}</summary><p>${t("Check the original order first. Here it confirms a single order of 55. Keep row 4 and remove the extra copy in row 5.", "Önce sipariş belgesini kontrol edin. Bu örnekte tek siparişin 55 adet olduğu doğrulandı. 4. satırı tutup 5. satırdaki kopyayı kaldırabilirsiniz.")}</p></details></div></section>
<section id="steps"><small>${t("Walkthrough · Synthetic data", "Ekran turu · Örnek veriler")}</small>
<h2>${t("From six rows to five approved records", "Altı satırdan beş onaylı kayda")}</h2>
<p>${t("These are Turkish pilot screenshots. Select one to enlarge it.", "Görselleri büyütmek için üzerine dokunun. Aşağıdaki sayılar yalnızca bu örnek dosyaya aittir.")}</p>
${steps.map(([img, title, p, q, alt], i) => `<div class="pilot-step"><div><small>0${i + 1} / 03</small><h3>${title}</h3><p>${p}</p><p>${q}</p></div><a target="_blank" rel="noopener" href="/showcase/${img}.png"><img loading="lazy" alt="${alt}" src="/showcase/${img}.png">${alt} ↗</a></div>`).join("")}
<div class="pilot-end"><b>${t("Where did the sixth row go?", "Altıncı kayıt nereye gitti?")}</b><p>${t("Three rows were flagged, but only one was removed. We kept one copy of the duplicate pair and corrected the row with the wrong dates and quantity. The other three stayed as they were.", "Üç satır işaretlendi, yalnızca bir kopya silindi. Tekrarlanan iki satırdan biri korundu. Hafta ve adet hatası olan satır düzeltildi. Sorunsuz üç satır aynen kaldı.")}</p></div></section>
<section id="questions"><h2>${t("Before you try ExcelPilot", "ExcelPilot hakkında sık sorulanlar")}</h2>${faqs.map(([q, a]) => "<details><summary>" + q + "</summary><p>" + a + "</p></details>").join("")}</section>
<section><h2>${t("Let’s review your workflow", "Sizin dosyanızda en çok hangi hata çıkıyor?")}</h2><p>${t("Tell me what your team imports and what you check manually. The form prepares a message that you can send via LinkedIn.", "Hangi kayıtları aktardığınızı ve bugün elle neleri kontrol ettiğinizi kısaca yazın. Form, LinkedIn üzerinden gönderebileceğiniz bir görüşme mesajı hazırlar.")}</p><div class="actions">${request}</div></section></div>`,
  );
};
