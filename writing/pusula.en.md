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
