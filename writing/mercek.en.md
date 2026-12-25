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


## Keeping filters across turns

The live lab has three stores and two 52-week years. Endpoint changes select the stores but all weeks contribute to period sales. For twelve weeks this starts at week 41. Restricting the result to outlets removes Bursa and keeps Ankara. Joining the previous year adds an amount without changing the cohort.

```sql
WHERE week >= $start AND ($outlet = 0 OR format = 'Outlet')
```
