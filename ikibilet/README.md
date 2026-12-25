# İki Bilet

[Örnek günlüğü aç](https://navycoder70.github.io/ikibilet/)

Film, kitap, dizi ve sinema kayıtları için iki kişilik Türkçe günlük. Tarih, ilerleme, katılanlar, notlar ve puanlar birlikte tutulur. Örnek kartları açabilir, içeriklerde arama yapabilir ve puana göre sıralayabilirsiniz.

## Yerel kullanım

Node.js 20.12+ gerekir. Portföy deposunun kök dizininden çalıştırın. İlk kurulumda iki farklı kullanıcı için kullanıcı adı ve parolayı içeren iki çiftlik JSON dizisini güvenli bir giriş aracıyla standart girdiden `node ikibilet/server.cjs --init` komutuna verin. Kurulum mevcut hesapların üzerine yazmaz. Kimlik bilgilerini depoya veya komut geçmişine eklemeyin.

Windows'ta Baslat.cmd dosyasını açın veya `node ikibilet/server.cjs` çalıştırıp http://127.0.0.1:4578 adresine gidin. Aynı Windows profilindeki iki hesap aynı kayıtları kullanır. Değişiklikleri görmek için sayfayı yenileyin. İşiniz bittiğinde çıkış yapın.

## Veri ve kapsam

Sunucu yalnızca IPv4 loopback adresinde dinler. GitHub Pages sadece örnekleri gösterir. Kullanıcı klasöründeki .iki-bilet dizininde users.json ayrı tuzlarla scrypt özetlerini, journal.json ise günlük kayıtlarını düz metin olarak tutar. Bu dizini özel tutun ve yedekleyin. Bilgisayar hesabına erişen kişiler dosyaları okuyabilir. İnternete açmak için tasarlanmamıştır.

Oturumlar sunucu belleğinde sekiz saat geçerlidir. Değişiklikler sürüm kontrolünden sonra geçici dosyaya yazılır. Eşzamanlı düzenleme çakışmasında sayfayı yenileyin.

## Test

Yerel sunucu kapalıyken Edge ve playwright-core ile `node ikibilet/test.cjs` komutunu çalıştırın. Test geçici bir kullanıcı dizininde iki hesapla yazma, okuma, düzenleme, çakışma, silme ve çıkış işlemlerini doğrular.
