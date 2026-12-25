# Testing Turkish text-to-SQL by its results

## Question

A query can run and still sum the wrong stores. I used three measures, six windows, two grouping rules and two store scopes to generate 72 questions.

## Method

I grouped the same raw records in Python, outside the generated SQL. The check compares group names, first and last weeks, differences and sales totals. All 72 matched.

```sql
SELECT category, SUM(sales) FROM weekly GROUP BY category
```

## Takeaway

This catches aggregation regressions. Testing paraphrases and ambiguous requests needs an independent question set.
