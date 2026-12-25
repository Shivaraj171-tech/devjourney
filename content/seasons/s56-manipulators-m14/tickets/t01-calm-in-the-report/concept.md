**The average of the last few**

A sensor adds a bit of chance to every reading. That is **noise**. Chance goes up as often as down, so in an average of n readings most of it cancels. The trembling shrinks to 1/√n.

A fixed error doesn't cancel. A scale that shows 3 N too much still does so after a thousand readings.

**Only what is known by now**

In a finished recording you can average four readings before a moment and four after it. That looks nice, and the line isn't even late.

On the arm the four later ones don't exist yet. A filter for a running arm may only use the past:

```python
readings = [1, 1, 1, 9, 9, 9]
k, n = 2, 3
print(sum(readings[k-1:k+2]) / 3, sum(readings[k-n+1:k+1]) / 3)
# 3.6666666666666665 1.0
```

The first one knows at moment 2 what will happen at moment 3.

**Calm costs time**

The average of the last n readings is about (n - 1) / 2 readings old. With nine readings at 100 per second that is 40 ms. Twice as many readings make it calmer and later.

A force that rises quickly has gone further than the average says. So take the shortest window that is calm enough.
