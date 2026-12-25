**A little of the new, most of the old**

Keep one number and move it part of the way to each new reading:

```text
value = value + share · (reading - value)
```

Quick changes hardly get through, slow ones do. Hence the name **low-pass filter**. It needs no list, and old readings fade away by themselves.

**Seconds, not steps**

A share of 0.1 **per reading** means something else on every arm. Five times as many readings per second take five times as many steps per second.

So say how slow the filter should be in seconds, with a **time constant** τ, and work out the share from the time between two readings:

```text
share = dt / (τ + dt)
```

After a sudden change the value has covered about 63 % of the way when τ is over.

```python
for rate in (100, 500):
    dt, value = 1 / rate, 0.0
    for _ in range(rate // 10):
        value += dt / (0.1 + dt) * (1 - value)
    print(rate, round(value, 2))
# 100 0.61
# 500 0.63
```

**How slow may it be**

A large τ is calm and late, a small one quick and nervous. When a reading comes too late or is lost, use the time that has really passed for dt.

And write τ next to the number in your settings, with its unit. "0.1" alone doesn't say whether it means seconds or a share.
