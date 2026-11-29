**Angles in Python: radians, atan2 and close enough**

Motors and people talk in degrees. Python's `math` module works in radians: a full turn is `2 * math.pi`, about 6.28, so 90° is `math.pi / 2`. Convert on the way in and on the way out.

```python
import math
a = math.radians(30)              # 0.5236
x, y = 1.2 * math.cos(a), 1.2 * math.sin(a)
print(round(x, 3), round(y, 3))   # 1.039 0.6
back = math.degrees(math.atan2(y, x))
print(round(back, 3))             # 30.0
```

`cos` gives the across part of a direction and `sin` the up part. `atan2(y, x)` goes the other way: from a point to its angle, between -180° and 180°. It looks at the signs of both numbers, so it knows (-1, 1) is at 135° and never divides by zero.

**atan2 wants y first**

`math.atan2(x, y)` runs without complaint and gives the angle measured from the y axis instead. On the 45° line x and y are equal, so a swap looks right there and nowhere else. Some textbooks print it as atan2(x, y), with the cosine-like term first. Before typing a formula into Python, check which order your source uses.

**Floats are almost never exactly equal**

Computers store most decimals a tiny bit off. `0.1 + 0.2 == 0.3` is False, and `math.cos(math.radians(90))` is 6.1e-17. Compare with a tolerance that means something on the arm.

```python
print(abs(0.1 + 0.2 - 0.3) <= 1e-9)   # True
```

**Checking Byte's angle code**

Test the four directions, 0°, 90°, 180° and -90°, plus one off the diagonal. A diagonal on its own can hide a swap.
