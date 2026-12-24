**Verifying AI claims**

An AI assistant can write a function in seconds and explain it just as fast. The explanation always *sounds* sure of itself, but it is a description of the code, not the code. Sometimes it describes what you asked for instead of what it actually wrote.

Think of a friend giving you directions with total confidence: helpful, but you still glance at the street signs. The code is the street sign. Check each claim against the real lines, and when in doubt, run a small example.

```python
def is_heavy(payload_g):
    return payload_g > 4500  # claim: "4500 g or more is heavy"

print(is_heavy(5000))  # True
print(is_heavy(4500))  # False
```

The claim says 4500 is heavy, but `>` means *more than* 4500, so the example at exactly 4500 disproves it.

Confidence is not evidence. "100% tested" means nothing until you see the tests, and edges like "exactly 4500" are where descriptions and code most often disagree.
