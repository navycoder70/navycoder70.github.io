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
