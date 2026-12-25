# Why two shipping questions failed

## Question

In the initial 12-question Atlas check, both “Paket varış tarihi?” and “Sevkiyatlar kaç günde ulaşır?” returned no sources. The passage said “Standart kargo teslimat süresi 3 iş günüdür.” The questions express the same need without the key shipping terms.

## Method

I ran a separate 100-query comparison. BM25 found neither passage. MiniLM ranked the relevant document fifth and second respectively. Hybrid reranking preserved those two ranks. At a cutoff of three, one of the failures remains.

```python
hits = sum(0 < rank <= 3 for rank in ranks)
```

## Takeaway

Inspect a single rank before celebrating aggregate recall. My next test would add ambiguous and unanswerable queries, then measure when the system should abstain.


## Separating rank from answer quality

I recorded the top five IDs, scores and elapsed time per query. BM25 may return nothing while a nearest neighbor always exists. Hybrid retrieval normalizes lexical scores within a query before adding the semantic score. Trigram Jaccard overlap reorders the first five. This can change Recall@3 even when Recall@5 stays fixed.

```python
fused = dense + .2 * lexical / max(1., lexical.max())
```
