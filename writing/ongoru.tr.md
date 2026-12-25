# 12 haftalık talep tahminini sınamak

## Soru

Üç tarihte eğitimi durdurup tahmini izleyen 12 haftanın talebiyle karşılaştırdım. Referans, geçen yılın aynı haftasını tekrarladı.

## Yöntem

Son dönemde mevsimsel MAE 8,323 adet oldu. XGBoost 4,559 ve LightGBM 4,572 elde etti. Tek tahmini incelemek için LightGBM’in toplamsal katkılarını gösterdim.

```python
assert np.allclose(contrib.sum(axis=1), predictions)
```

## Çıkarım

İlk iki dönemden 9,26 adetlik hata yarıçapı elde ettim. Son kapsama %88,92 ile %90 hedefinin altında kaldı. Takvim sentetik olduğu için gerçek sipariş kararları öncesi yeniden doğrulama gerekiyor.
