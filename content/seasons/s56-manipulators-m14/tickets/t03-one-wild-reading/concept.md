**The one in the middle**

Noise is small and goes both ways. A loose cable, a reflection or a lost message gives something else: one reading that is wildly wrong. It is called an **outlier**, or a spike.

An average lets everybody have a say, in proportion to size. A reading of 320 among four of 2 gives 66.

**The one in the middle**

Sort the readings and take the one in the middle. That is the **median**. How wild the largest one is doesn't matter, it only counts as "the largest".

```python
window = [2.0, 2.1, 320.0, 1.9, 2.0]
print(round(sum(window) / 5, 1), sorted(window)[2])
# 65.6 2.0
```

With five readings the median survives two wild ones, with three it survives one.

**What it costs**

A real push has to win the majority first. With five readings that takes three, so the push shows two readings late. At 100 readings per second that is 20 ms.

After that the median jumps in one go. An average would climb in steps, through forces that never existed. Many arms use both, first the median against spikes, then a low-pass against the trembling.
