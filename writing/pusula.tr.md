# SQL’i tekrarlamadan onay almak

## Soru

Grafik kesintisi duraklatılan düğümü baştan çalıştırabilir. İkinci SQL okumasını önlemek için kararı birleşim sonrasında ayrı bir düğüme aldım.

## Yöntem

Onay işlevi mantıksal bir değer döndürüyor ve grafik devam ediyor. İki yanıtı da deneyip SQL olaylarını saydım. Ret halinde rapor üretilmedi.

```python
decision = interrupt(preview)
```

## Çıkarım

Bellek tabanlı kayıt deneyleri tekrarlanabilir kılıyor. Gerçek bir onay kuyruğu için kalıcı durum ve onaycı kimliğini içeren denetim kaydı gerekiyor.


## İkinci denemeyi sınırlamak

Salt okunur SQL adımına zaman aşımı ekledim. Ankara ve İzmir için önce referans raporu kaydettim. Bir kesintide ikinci deneme iki raporu da kurtardı. İki kesintiyle iki çalışma da rapor üretmeden durdu. Dört yapay hata senaryosundan ikisinin kurtarılması üretim güvenilirliğini göstermez. Onayı tekrar çalıştırmak ise aynı işlemi iki kez uygulayabilir.

```python
if attempt == 2 or fn is not sql:
    raise
```
