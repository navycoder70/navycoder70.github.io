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


## Modeli ne zaman yeniden eğitiriz?

Son 12 haftayı bir önceki yılın aynı haftalarıyla karşılaştırdım. Geçmişte belirlenen dilimlerle hesaplanan PSI 0,0174 çıktı. Bu deney için belirlediğim 0,2 sınırının altında kaldığı için otomatik adım eğitimi atladı. Zorunlu çalıştırmada LightGBM adayını yerel MLflow kaydına aldım. PSI düşük olsa bile etiketler geldiğinde tahmin hatasını ayrıca ölçmek gerekiyor.

```python
score = psi(y[ids, origin-64:origin-52], y[ids, origin-12:origin])
```
