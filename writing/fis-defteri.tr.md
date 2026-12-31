# Fiş Defteri · Bir fişten aylık harcamaya

Örnek bir market fişinde süt 32,50 TL, ekmek 15 TL. Kasadan çıkan tutar 47,50 TL. “Bu ay süte ne kadar verdim?” sorusunu yanıtlamak için fişin içindeki ürünleri ve her birinin fiyatını ayrı tutmam gerekiyordu.

## Fotoğraftan ürün listesine

Önce telefondan seçilen fotoğrafı tarayıcıda boyutlandırıyorum. Tesseract.js, Türkçe dil dosyasıyla görseldeki yazıları okuyor. Bu işleme optik karakter tanıma, kısaca OCR deniyor. Okuma cihazda gerçekleşiyor. Kullanıcı ayrıca saklamayı seçerse fotoğrafın küçültülmüş kopyasını hesabına yüklüyorum.

Metni satır satır inceliyorum. Ürün adını ve satırın sonundaki fiyatı ayırıyorum. İndirimi eksi tutar olarak işliyorum. KDV, ara toplam ve ödeme satırlarını ürün listesine eklemiyorum. Aksi halde aynı ödeme birden fazla kez sayılabilir.

## Bir liralık hata nasıl yakalanır?

Süt fiyatı 31,50 TL okunursa ürünler 46,50 TL eder. Fişteki 47,50 TL ile aradaki bir lirayı gösteriyorum. Fiş toplamı varsa iki tutar eşleşene kadar kayıt düğmesi kapalı. Toplam okunamadığında kullanıcı tutarı elle girebiliyor. Hesapları tam sayı kuruşla yapıyorum.

Toplamın tutması tek başına yeterli değil. Bir ürün bir lira düşük, diğeri bir lira yüksek okunabilir. Bu yüzden uygulamada fotoğrafı ve düzenlenebilir ürünleri yan yana incelemek mümkün. Tarih, ürün ve fiyat kontrolünü kullanıcı onaylıyor. Portföydeki alıştırmada tutarları bildiğim için her satırı ayrı ayrı da kontrol edebiliyorum.

## Kaydı ve fotoğrafı nasıl ayırdım?

Ekranları React ve TypeScript ile oluşturdum. Cloudflare Workers üzerindeki sunucu, hesap kimliğini ChatGPT oturumundan alıyor. Veritabanı sorgularını o hesapla sınırlıyorum. Gider ve ürünler D1’de, isteğe bağlı fotoğraf R2’de tutuluyor. Aynı gün aynı mağazada aynı tutarı yeniden girince uygulama ikinci bir alışveriş olup olmadığını soruyor.

## Nasıl test ettim?

Yerel tarayıcı testinde hazırladığım örnek görselden süt ve ekmek doğru okundu. Fiş toplamını 48 TL yaptığımda kayıt engellendi. Doğru tutarla kaydettiğimde 1.249,50 TL elektrik faturasıyla birlikte aylık toplam 1.297 TL oldu. Farklı bir test hesabının fotoğrafı okuyamadığını ve kaydı silemediğini de kontrol ettim.

Bu deneme tek bir temiz örnek üzerinden yapıldı. Silik baskı, kat izi ve farklı mağaza düzenleri için bir doğruluk oranı ölçmedim. Bu nedenle ham metni gösteriyor ve elle düzeltmeye izin veriyorum.
