module.exports = (records,t)=>{
  if (!records.length) return "";
  const escape = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const items = records.map(({issuer,title,url,unit,date})=>{
    const proof = new URL(url);
    if (proof.protocol !== "https:" || proof.username || proof.password || !title || !issuer)
      throw Error("Invalid public credential");
    const issued = new Intl.DateTimeFormat(t("en-GB","tr-TR"),{dateStyle:"long",timeZone:"UTC"}).format(new Date(date));
    return '<article><small>'+escape(issuer)+' Agents Course · '+t('Unit '+Number(unit), Number(unit)+'. ünite')+' · <time datetime="'+escape(date)+'">'+issued+'</time></small><h3>'+escape(title)+'</h3><p>'+t("Agent fundamentals, tool use and the ReAct cycle.","Ajanların çalışma mantığı, araç kullanımı ve ReAct döngüsü.")+'</p><div class="actions"><a href="'+escape(proof.href)+'">'+t("View certificate","Sertifikayı görüntüle")+'</a></div></article>';
  });
  return '<section id="credentials"><h2>'+t("AI certificates and badges","Yapay zekâ sertifikaları ve rozetleri")+'</h2>'+items.join("")+'</section>';
};
