# Türkçe SQL üretimini sonuçlarıyla sınamak

## Soru

Çalışan bir sorgu yanlış mağazaların toplamını verebilir. Üç ölçü, altı dönem, iki kırılım ve iki mağaza kapsamından 72 soru ürettim.

## Yöntem

Aynı ham kayıtları üretilen SQL’den bağımsız biçimde Python’da grupladım. Grup adları, ilk ve son hafta, farklar ve satış toplamları 72 örnekte de eşleşti.

```sql
SELECT category, SUM(sales) FROM weekly GROUP BY category
```

## Çıkarım

Bu deney toplama hatalarını yakalıyor. Farklı ifadeler ve belirsiz sorular için bağımsız bir soru seti gerekiyor.


## Filtreyi korumak

Canlı deneyde üç mağaza, iki yıl ve yıl başına 52 hafta var. Önce son 12 haftayı seçiyorum. İlk ve son haftanın kapasite ve satış farkı mağazaları seçiyor. Dönem toplamı ise 41. haftadan 52. haftaya kadar tüm kayıtları kapsıyor. Outlet filtresini ekleyince Bursa eleniyor. Ankara kalıyor. Önceki yıl karşılaştırması bu kümeyi değiştirmiyor.

```sql
WHERE week >= $start AND ($outlet = 0 OR format = 'Outlet')
```
