# Approval without rerunning SQL

## Question

A graph interrupt can restart the interrupted node. I moved the decision into its own node after the join so a second SQL read is unnecessary.

## Method

A reviewer callback returns a Boolean and the graph resumes. I tested both responses and counted SQL events. Rejection produces no report.

```python
decision = interrupt(preview)
```

## Takeaway

The memory store makes tests reproducible. A real review queue would require durable state and an audit record of reviewer identity.


## Bounding retries

I injected timeouts into the read-only SQL step. For each city the no-fault report was the reference. One timeout was recovered in both cities. Two consecutive timeouts stopped both runs. Two recoveries out of four injected cases say nothing about production availability. Repeating a side effect would require an idempotency key.

```python
if attempt == 2 or fn is not sql:
    raise
```
