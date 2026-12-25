# A 12-week retail backtest

## Question

I froze training at three dates and compared each forecast to demand observed over the next 12 weeks. The reference simply repeated last year’s week.

## Method

On the last window, seasonal MAE was 8.323 units. XGBoost reached 4.559 and LightGBM 4.572. I expose the latter’s additive contributions so a visitor can inspect a single prediction.

```python
assert np.allclose(contrib.sum(axis=1), predictions)
```

## Takeaway

The first two folds supplied a residual radius of 9.26 units. The final coverage of 88.92% fell short of 90%. A synthetic calendar makes this a modeling exercise, not a replenishment policy.


## When should training run again?

I compared the last twelve observed weeks with the same period a year earlier. PSI was 0.0174 using reference bins. The experiment threshold of 0.2 skipped retraining. A forced run registered a LightGBM candidate in local MLflow. Stable inputs can still hide errors, so evaluation after labels arrive remains necessary.

```python
score = psi(y[ids, origin-64:origin-52], y[ids, origin-12:origin])
```
