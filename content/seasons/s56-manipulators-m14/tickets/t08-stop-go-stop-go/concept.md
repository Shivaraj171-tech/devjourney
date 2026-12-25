**One line, crossed again and again**

A distance of 1.20 m, measured with 2 cm of noise, is sometimes 1.19 and sometimes 1.21. With a single limit at 1.20 the arm changes its mind each time.

A smoother filter makes it rarer, and later. The cause stays, because the rule asks for a decision where there is none to make.

**Two limits**

Stop below 1.20 m. Go on only above 1.35 m. In between, **stay as you are**. A heater with a thermostat works like that. The idea is called **hysteresis**.

The rule now needs a memory, because at 1.25 m the answer depends on what was before.

```python
on = False
for gap in (1.5, 1.25, 1.1, 1.25, 1.5):
    on = on if 1.2 <= gap <= 1.35 else gap > 1.35
    print(int(on), end=" ")
# 1 1 0 0 1
```

Twice 1.25 m, and two different answers.

**On which side the room goes**

The lower limit is the safe distance. Don't touch that one. Put the second limit **above** it, so that the arm waits a little longer and never less.

The room between the two should be several times the noise. 15 cm against 2 cm is plenty.
