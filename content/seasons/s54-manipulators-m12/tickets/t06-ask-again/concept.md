**Show the way back**

Rosa moves well, so her recordings hold only good places. A beginner needs to see how to get out of a bad one.

You can't guess in advance which bad places the copy will reach. So let it drive and look.

**One round of practice**

1. The copy drives.
2. For every place it reached, the teacher says what **they** would do there.
3. These examples join the old ones, and the copy learns from all of them.
4. Again.

This is called **DAgger**, short for dataset aggregation (Ross, Gordon and Bagnell, 2011). The places come from the copy and the answers from the teacher.

**Learning from yourself**

Write down the copy's own step as the right answer, and it only learns to do what it does already. The number of examples grows. Nothing else does.

```python
rule = lambda seen: 0.0
examples = [(seen, rule(seen)) for seen in (1, 2, 3)]
print(all(step == rule(seen) for seen, step in examples))
# True
```

The error on such examples is always 0.
