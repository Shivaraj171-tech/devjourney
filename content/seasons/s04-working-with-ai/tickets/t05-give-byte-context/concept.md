**Specs and context**

An AI assistant only knows what you tell it plus what it has seen elsewhere. Ask "write a heavy trip report" and it fills every gap with a guess from some other codebase. Give it *context* (your real function names, the inputs, the exact output, the edge cases and one worked example) and the guesses disappear.

It's like ordering a cake: "a birthday cake" gets you *a* cake; "chocolate, for 8 people, says Happy 30th Sofia, no nuts" gets you *the* cake.

A good spec says exactly what happens at the edges, so the AI and your tests agree on the answer:

```python
# Spec: "heavy means MORE than 4500 g"
trips = [5000, 4500, 7000]
heavy = []
for t in trips:
    if t > 4500:
        heavy.append(t)
print(heavy)  # [5000, 7000]
```

**Write down what done looks like.** A vague prompt plus a confident answer is the worst mix: you get code that runs but solves a different problem. If you can't write down what "done" looks like, the AI can't either.
