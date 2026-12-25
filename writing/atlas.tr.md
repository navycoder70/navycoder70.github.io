# İki kargo sorusu neden başarısız oldu?

## Soru

Atlas’ın ilk 12 soruluk testinde “Paket varış tarihi?” ve “Sevkiyatlar kaç günde ulaşır?” için kaynak dönmedi. Belgede “Standart kargo teslimat süresi 3 iş günüdür.” yazıyordu. Sorular aynı ihtiyacı farklı kelimelerle anlatıyordu.

## Yöntem

Ayrı 100 soruluk karşılaştırmada BM25 iki soruda da belgeyi bulamadı. MiniLM doğru kaynağı sırasıyla beşinci ve ikinci sıraya aldı. Hibrit yeniden sıralama bu iki sırayı değiştirmedi. İlk üç ölçütünde bir hata hâlâ sürüyor.

```python
hits = sum(0 < rank <= 3 for rank in ranks)
```

## Çıkarım

Toplam başarı oranıyla birlikte tek tek sıraları da inceliyorum. Sonraki deneyde belirsiz ve yanıtsız sorular ekleyip hangi durumlarda yanıt vermemek gerektiğini ölçeceğim.
