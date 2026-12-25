**Do what was done in the most similar moment**

The simplest way to use examples: compare what you see now with every example, pick the most similar one, and repeat its step. This is called **nearest neighbour**. There is nothing to train.

"Similar" means a small distance between two lists of numbers.

**Grams shout, metres whisper**

Metres and grams end up in one sum. A 10 cm difference counts 0.1. A wobble of 2 g counts 2.

```python
import math
now = (0.05, 201)
print(round(math.dist(now, (0.06, 199)), 2), round(math.dist(now, (0.55, 201)), 2))
# 2.0 0.5
```

The second example is half a metre away, and still it wins.

**Divide by how much it varies**

Divide each number by its **spread** over all examples, the largest value minus the smallest. Then 1 means "from one end to the other" for every number, and the units are gone.

A number that never changes has a spread of 0. It can't tell examples apart, so any divisor will do. Take 1.
