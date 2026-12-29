const fs = require("node:fs");
module.exports = ({ t, root, link, esc, page, records }) => {
  const route = root + "blog/pusula-coder/";
  const title = t("How I trained Pusula-Coder", "Pusula-Coder’ı nasıl eğittim?");
  const intro = t("I wanted to see whether a small model could solve more Python problems after studying worked examples. Here’s what I tried on my laptop and how to try the result yourself.",
    "Çözümlü örneklerle çalışan küçük bir model, daha önce görmediği Python sorularında daha başarılı olur mu? Bunu dizüstü bilgisayarımda denedim. Aynı modeli sen de kullanabilirsin.");
  records = records.filter(r => r.issuer === "Hugging Face");
  const model = records.find(r=>r.verification);
  const py = fs.readFileSync("evidence/pusula.py","utf8").replace(/^\uFEFF/,"");
  const code = s=>'<pre tabindex="0"><code>'+esc(s)+'</code></pre>';
  const section = (id,n,h,body)=>'<section id="'+id+'"><small>'+n+' / 05</small><h2>'+h+'</h2>'+body+'</section>';
  const step = (a,b)=>'<div><strong>'+a+'</strong><p>'+b+'</p></div>';
  const action = (url,label)=>link(url,label,"primary");
  const rows = records.map(r=>{
    const training = !!r.verification;
    const heading = training ? r.title : r.course+" · "+r.title;
    const text = training ? t("The course team ran my coding agent on unseen problems and confirmed that it beat the base model.","Kurs ekibi kodlama ajanımı saklı sorularda yeniden çalıştırdı ve temel modeli geçtiğini doğruladı.") :
      r.project ? t("My separate Pusula GAIA agent searched the web and inspected files. It solved 8 of 20 course questions.","Ayrı bir proje olan Pusula GAIA ajanı internette arama yapıp dosyaları inceledi. Kursun 20 sorusundan 8’ini doğru yanıtladı.") :
      r.course.includes("LLM") ? t("Unit 1 covered tokens, Transformers and how a model generates text.","İlk ünitede modelin metni nasıl küçük parçalara ayırdığını ve sıradaki parçayı nasıl seçtiğini öğrendim.") :
      t("In Unit 1 I learned how an agent uses a tool, inspects the result and decides what to do next.","İlk ünitede bir ajanın araç kullanıp sonucu inceleyerek sonraki adıma nasıl karar verdiğini öğrendim.");
    return '<div class="pg-proof"><a href="'+r.url+'"><img loading="lazy" width="2000" height="1414" src="'+(r.preview||r.url)+'" alt="'+esc(heading)+'"></a><div><strong>'+esc(heading)+'</strong><p>'+text+'</p>'+
      link(r.url,t("View credential","Belgeyi aç"))+(training?' · '+link(r.verify,t("Verify","Doğrula"))+' <code>'+esc(r.verification)+'</code>':r.project?' · '+link(r.project,t("Agent code","Ajan kodu")):'')+'</div></div>';
  }).join("");
  const pct=(n)=>t(n+"%","%"+n.replace(".",","));
  const bar=(label,n)=>'<div class="pg-bar"><span>'+label+'</span><b>'+pct(n)+'</b><div><i style="width:'+n+'%"></i></div></div>';
  const demo = '<div class="pg-demo"><small>'+t("Recorded output · local GPU","Kaydedilmiş çıktı · yerel GPU")+'</small><p>'+t("Write a Python function that sums the even integers in a list.","Bir listedeki çift tam sayıları toplayan bir Python fonksiyonu yaz.")+'</p>'+
    code('def sum_even_integers(lst):\n    return sum(num for num in lst if num % 2 == 0)')+
    '<label for="pg-input">'+t("Try other integers, separated by commas","Virgülle ayırarak farklı tam sayılar dene")+'</label><input id="pg-input" maxlength="100" value="3, 4, 8, 11"><output for="pg-input" aria-live="polite">4 + 8 = 12</output><p>'+t("This browser demo repeats the calculation in JavaScript. Your numbers stay on this page. The download runs the actual model.","Burada tarayıcın aynı hesabı JavaScript ile yapıyor. Sayıların bu sayfada kalıyor. Modeli çalıştırmak için aşağıdaki dosyayı indir.")+'</p></div>';
  const html='<div class="pg"><small>Mehmet Özlü · 29.12.2026 · QLoRA</small><h1>'+title+'</h1><p>'+intro+'</p><div class="actions">'+action("#try",t("Try the model","Modeli dene"))+link("#results",t("See the results","Sonuçları gör"))+link("#proof",t("Four credentials","Dört belge"))+'</div>'+
  section("example","01",t("What does the model do?","Model ne yapıyor?"),demo)+
  section("training","02",t("From examples to an adapter","Örneklerden adaptöre"),
    '<div class="pg-flow">'+
    step("01 · Qwen3-1.7B",t("I started with a model that already understood language and code. I kept its original weights fixed.","Dil ve kod bilgisi olan hazır bir model seçtim. Modelin mevcut ağırlıklarını sabit tuttum."))+
    step(t("02 · 128 examples","02 · 128 örnek"),t("I selected one assistant response per training problem. The model saw the context, but only its response counted toward the training loss.","Her eğitim sorusundan bir asistan yanıtı seçtim. Model soruyu ve önceki adımları gördü. Eğitimde hata hesabına yalnızca asistanın yanıtı girdi."))+
    step(t("03 · 64 updates","03 · 64 güncelleme"),t("I loaded the base model in 4 bits to fit my RTX 4060 laptop GPU. Every two examples I updated a small set of extra weights called a LoRA adapter.","Temel modeli dizüstü bilgisayarımdaki RTX 4060’a sığdırmak için 4 bit olarak yükledim. Her iki örnekte bir, LoRA adaptörü denen küçük bir ek ağırlık grubunu güncelledim."))+'</div><p>'+
    t("This technique is called QLoRA. The 12.9 MB file contains what changed. You need the original model too. I set aside 20 other examples to check how closely the model followed the sample answers.","Bu yönteme QLoRA deniyor. 12,9 MB’lık dosya yalnızca öğrenilen değişiklikleri içeriyor. Çalışması için temel model de gerekiyor. Örnek yanıtlara ne kadar yaklaştığını kontrol etmek için 20 soruyu eğitimden ayrı tuttum.")+'</p>'+
    link("https://huggingface.co/datasets/training-agents-course/mbpp-teacher-traces",t("Training examples","Eğitim örnekleri"))+' · '+link("https://huggingface.co/Qwen/Qwen3-1.7B",t("Base model","Temel model")))+
  section("results","03",t("How much did it improve?","Ne kadar gelişti?"),
    '<div class="pg-result"><strong>'+t("Course team evaluation · unseen problems","Kurs ekibinin değerlendirmesi · saklı sorular")+'</strong>'+bar("Qwen3-1.7B","35.71")+bar("Pusula-Coder v0.2","41.02")+'<p>'+t("Gain of 5.3 percentage points. The 95% interval ran from +1.7 to +8.7 points.","Artış 5,3 yüzde puan. %95 güven aralığı +1,7 ile +8,7 puan arasındaydı.")+'</p></div><p>'+
    t("Each solution runs against several tests. Passing three of four gives 75% for that run. The bars show the average fraction of tests passed. A score of 41.02% does not mean that 41.02% of problems were completely solved.","Her çözüm birkaç testten geçiyor. Bir denemede dört testin üçünü geçen çözüm %75 alıyor. Çubuklar bu oranların ortalamasını gösteriyor. %41,02, soruların %41,02’sinin eksiksiz çözüldüğü anlamına gelmiyor.")+'</p><details><summary>'+t("Why does the model card show 57.35%?","Model sayfasında neden %57,35 yazıyor?")+'</summary><p>'+
    t("My preliminary run used 257 public problems with three attempts per model per problem. The average rose from 51.49% to 57.35%. Pusula did better on 86 problems, worse on 50 and tied on 121. The course team then used a different set of problems.","Ön testte herkese açık 257 soruyu iki modele de üçer kez çözdürdüm. Ortalama %51,49’dan %57,35’e çıktı. Pusula 86 soruda daha iyi, 50 soruda daha kötü sonuç verdi. 121 soruda sonuç aynıydı. Kurs ekibi daha sonra farklı sorular kullandı.")+'</p></details>')+
  section("try","04",t("Run it yourself","Kendi bilgisayarında dene"),
    '<p>'+t("Use Python 3.12 in a fresh virtual environment. Download the script, open a terminal in its folder and run these two commands. The first run downloads several GB. CPU mode works more slowly. No API key is needed.","Python 3.12 ile yeni bir sanal ortam kullan. Dosyayı indir, bulunduğu klasörde terminal aç ve aşağıdaki iki komutu sırayla çalıştır. İlk kullanımda birkaç GB veri iner. Ekran kartı olmadan işlem daha yavaş sürer. API anahtarı gerekmez.")+'</p><div class="actions"><a class="primary" download href="/evidence/pusula.py">'+t("Download Python example","Python örneğini indir")+'</a>'+link(model.project,t("Model on Hugging Face","Hugging Face’te aç"))+'</div>'+
    code("python -m pip install torch==2.8.0 transformers==4.57.3 peft==0.18.0 accelerate==1.16.0 huggingface_hub==0.36.2\npython pusula.py")+
    '<p>'+t("To change the task, edit the question in the last line. The script prints the answer without executing it. Review generated code before running it. The agent’s benchmark tools are separate.","Yeni bir soru için dosyanın son satırındaki metni değiştir. Örnek, üretilen kodu yalnızca ekrana yazdırır. Çalıştırmadan önce kodu incele. Kursun test araçları bu örneğe dahil değil.")+'</p><details><summary>'+t("Inspect the script","Dosyanın içeriğini incele")+'</summary>'+code(py)+'</details>')+
  section("proof","05",t("What I learned on Hugging Face","Hugging Face’te neler öğrendim?"),rows+
    '<p>'+t("Start with the first unit of the LLM Course, then practice tool use in Agents Course. Training Agents covers fine-tuning and evaluation.","Başlamak için önce LLM Course’un ilk ünitesini, ardından araç kullanımı için Agents Course’u öneririm. Training Agents’ta modelin nasıl eğitildiğini ve ölçüldüğünü uygulayabilirsin.")+'</p><div class="actions">'+
    ["llm-course","agents-course","training-agents-course"].map((slug,i)=>link("https://huggingface.co/learn/"+slug+"/",["LLM Course","Agents Course","Training Agents"][i])).join("")+'</div>')+'</div>';
  page(route,title,intro,html);
  return {route,title};
};
