# Uygulama Atölyesi

[36 Türkçe prototipi aç](https://navycoder70.github.io/atolye/)

Bu dizin tek bir web uygulamasıdır. Modüller URL parçasıyla açılır. Kalıcı hesap, veritabanı veya gerçek cihaz bağlantısı yoktur. Denemeleri izinli verilerle yap. Dosyalar sunucuya yüklenmez. İsteğe bağlı ses tanıma tarayıcının dış hizmetini kullanabilir. Ses paylaşımından önce ayrıca onay alınır.

## Üç dakikalık demo

1. KeşfetTR’de örnek Bursa metnini uygula. Yağmur ve alternatif durak düğmelerini kullan. Bütçeyi 100 TL’ye indirip kısıtın etkisini gör.
2. PlakaAI’da sentetik plakayı okut. Metni kontrol et ve girişi kaydet. Tekrar okutup çıkışı kaydet. Günlük maskelidir. Başka modüle geçişte silinir.
3. YuvaAI’da salon ışıklarını ayarla. Çıkış senaryosunu çalıştır. Evİkizi’nde durumları geri oynat.
4. DeneyAI’da engel ekle. Q-learning sonucunu en kısa yol ile karşılaştır. Düşük eğitim bütçesinde rota bulunamayabilir.

## Kapsam ve sınırlar

| Modül | Çalışan yöntem | Sınır |
|---|---|---|
| KeşfetTR, GeziAI, NeYenir | Anahtar kelimeler, zaman ve bütçe kısıtları, ağırlıklı sıralama | Beş örnek şehir, temsili duraklar ve değerlendirmeler. Gerçek sefer veya mekân verisi yok |
| UlaşTR, EngelsizYol | Dijkstra, erişim kısıtlı bağlantılar | Örnek ağ, sahada doğrulanmış rota yok |
| TrafikAI, MahalleAI, ŞarjTR | Parametrik senaryolar | Canlı trafik, istasyon veya emlak hizmeti yok |
| AfetHarita | [AFAD](https://www.afad.gov.tr/afet-ve-acil-durum-cantasi-nasil-hazirlanmali) hazırlık listesi ve [e-Devlet](https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-baskanligi) yönlendirmesi | Acil durum navigasyonu veya çevrimdışı harita sunmaz |
| PlakaAI, MenüAI, EvrakAI | Yerel Tesseract OCR, metin kuralları | Net ve kırpılmış kare gerekir. Canlı akışta otomatik takip veya yetkilendirme yok |
| ParkBul, RafGözü | Sabit kamera açısından boş ve güncel kare arasındaki ortalama piksel farkı | Hücreler eşit boyutlu, ürün kimliği elle kontrol edilir |
| KilerAI, ÇöpAI | EfficientNet Lite0 ile tek nesne için beş aday, manuel doğrulama | Genel nesne sınıfı gıda tarihi veya ambalaj malzemesini kanıtlamaz |
| BitkiDoktoru, HasarAI, SayBak | Renk oranı, elle işaretleme, bağlı bileşenler | Teşhis, hasar kararı veya örtüşen nesnelerde güvenilir sayım yok |
| YuvaAI, WattAI, Sula, Evİkizi | Sanal durum geçmişi, komut kuralları ve tüketim hesapları | Fiziksel cihaz kontrolü yok |
| ŞefAI, MekânRadar | Malzeme eşleme, zamanlayıcı ve konu sözlüğü | Örnek tarifler ve kısa yorumlar |
| ToplantıAI, ÇağrıAI, DilArkadaşım, SesliNot, PodcastAI | Tarayıcı diktesi ve kurallarla metin işleme | Tek seferlik konuşma veya yapıştırılmış metin. Dosya transkripsiyonu ve fonetik değerlendirme yok |
| RobotAI, DeneyAI, OdaAI | Genişlik öncelikli arama, Q-learning ve dikdörtgen çakışma denetimi | 2B simülasyon, fiziksel robot ve AR bağlantısı yok |
| İşaretAI | MediaPipe ile 21 nokta, normalize edilmiş el koordinatları ve en yakın komşu | Kullanıcının sabit poz örnekleri, işaret dili çevirisi yok |
| TeklifAI, VardiyaAI | Teklif hesabı ve izin kısıtlı açgözlü atama | Taslaklar, tek vardiya ve günlük planlama |

## Yerel çalışma ve testler

Depo kökünde `python -m http.server 8988 --bind 127.0.0.1 --directory atolye` çalıştır. İkinci terminalde playwright-core ve Edge ile `node verify-atolye.cjs` çalıştır. Chrome için BROWSER ortam değişkenini chrome yap.

Testler iki ekran genişliğinde her sayfayı açar. Sentetik OCR, iki görüntüde doluluk, model yükleme, ev geçmişi, robot rotası ve teklif toplamı için ayrı kontroller var. Bu kontroller model doğruluğu ölçümü değildir.

## Bağımlılıklar

- Tesseract.js 6.0.1, tesseract.js-core 6.1.2, @tesseract.js-data/eng ve tur 1.0.0. Dil dosyaları 4.0.0_best_int. Bildirimler vendor dizininde.
- @mediapipe/tasks-vision 1.5.0. [Hand Landmarker float16 v1](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) ve [EfficientNet Lite0 float32 v1](https://storage.googleapis.com/mediapipe-models/image_classifier/efficientnet_lite0/float32/1/efficientnet_lite0.tflite). Kaynak paketlerin lisans ve bildirim dosyaları vendor dizininde.
