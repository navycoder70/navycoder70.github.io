module.exports = (records,t)=>{
  if (!records.length) return "";
  const escape = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const items = records.map(({issuer,course,topics,title,url,unit,date,preview,project,verification,verify,badge,validUntil})=>{
    const proof = new URL(url);
    if (proof.protocol !== "https:" || proof.username || proof.password || !title || !issuer)
      throw Error("Invalid public credential");
    const issued = new Intl.DateTimeFormat(t("en-GB","tr-TR"),{dateStyle:"long",timeZone:"UTC"}).format(new Date(date));
    if (badge) {
      const until = new Intl.DateTimeFormat(t("en-GB","tr-TR"),{dateStyle:"long",timeZone:"UTC"}).format(new Date(validUntil));
      return '<article class="course-proof academy-proof"><a href="'+escape(proof.href)+'"><img src="'+escape(badge)+'" alt="'+escape(title)+' · '+escape(issuer)+'" loading="lazy" width="400" height="400"></a><div><small>'+escape(issuer)+' · '+t("Course badge","Kurs rozeti")+'</small><h3>'+escape(title)+'</h3><p>'+escape(t(...topics))+'</p><small>'+t("Issued","Veriliş")+' · <time datetime="'+escape(date)+'">'+issued+'</time><br>'+t("Valid until","Geçerlilik sonu")+' · <time datetime="'+escape(validUntil)+'">'+until+'</time></small><div class="actions"><a class="primary" href="'+escape(proof.href)+'">'+t("Verify badge","Rozeti doğrula")+'</a></div></div></article>';
    }
    if ((preview || verification) && project) {
      const safe = value => {
        const u = new URL(value);
        if (u.protocol !== "https:" || u.username || u.password) throw Error("Invalid credential link");
        return escape(u.href);
      };
      if (verification) {
        return '<article class="course-proof"><a href="'+safe(url)+'"><img src="'+safe(url)+'" alt="'+escape(title)+' · Mehmet Özlü" loading="lazy" width="2000" height="1414"></a><div><small>'+escape(issuer)+' · <time datetime="'+escape(date)+'">'+issued+'</time></small><h3>'+escape(title)+'</h3><p>'+escape(t(...topics))+'</p><p>'+t("Verification ID","Doğrulama kodu")+' · <code>'+escape(verification)+'</code></p><div class="actions"><a class="primary" href="'+safe(url)+'">'+t("View certificate","Sertifikayı aç")+'</a><a href="'+safe(project)+'">Pusula-Coder v0.2</a><a href="'+safe(verify)+'">'+t("Verify with Hugging Face","Hugging Face’te doğrula")+'</a></div></div></article>';
      }
      return '<article class="course-proof"><a href="'+escape(proof.href)+'"><img src="'+safe(preview)+'" alt="Hugging Face Agents Course · Mehmet Özlü" loading="lazy" width="2000" height="1414"></a><div><small>'+escape(issuer)+' Agents Course · <time datetime="'+escape(date)+'">'+issued+'</time></small><h3>'+escape(title)+'</h3><p>'+t("For the final project, I built Pusula, a local agent that searches the web, analyzes files and checks calculations. It solved 8 of 20 questions in the course’s GAIA evaluation.","Bitirme projesi olarak web’de arama yapan, dosyaları inceleyen ve hesaplamaları kontrol eden Pusula ajanını geliştirdim. Bilgisayarımda çalışan ajan, kursun GAIA değerlendirmesinde 20 sorudan 8’ini doğru yanıtladı.")+'</p><div class="actions"><a class="primary" href="'+escape(proof.href)+'">'+t("View certificate (PDF)","Sertifikayı aç (PDF)")+'</a><a href="'+safe(project)+'">'+t("Pusula source code","Pusula kaynak kodu")+'</a></div></div></article>';
    }
    return '<article><small>'+escape(issuer)+' · '+escape(course)+' · '+t('Unit '+Number(unit), Number(unit)+'. ünite')+' · <time datetime="'+escape(date)+'">'+issued+'</time></small><h3>'+escape(title)+'</h3><p>'+escape(t(...topics))+'</p><div class="actions"><a href="'+escape(proof.href)+'">'+t("View certificate","Sertifikayı görüntüle")+'</a></div></article>';
  });
  return '<section id="credentials"><h2>'+t("AI certificates and badges","Yapay zekâ sertifikaları ve rozetleri")+'</h2>'+items.join("")+'</section>';
};
