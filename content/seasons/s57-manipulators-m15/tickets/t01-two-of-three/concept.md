**More ways than one**

Hold your fingertip on a spot on the table. You can still move your elbow. Your arm has more joints than the fingertip needs. Such an arm is **redundant**.

Here three joints serve two numbers, x and y. In space, an arm with seven joints serves six. For a wanted hand speed there isn't one set of joint speeds, but a whole line of them.

**The one with the least motion**

Out of all of them take the one whose squared speeds add up to the least. It is

```text
speeds = Jᵀ · (J · Jᵀ)⁻¹ · v
```

The part in front of v is the **pseudo-inverse** of J. J·Jᵀ is a 2 by 2 matrix here, so you can invert it by hand.

```python
J = [[0.0, -0.4, -0.3], [0.5, 0.0, 0.0]]
xx = sum(a * a for a in J[0])
print(round(xx, 2), [round(a * 0.1 / xx, 2) for a in J[0]])
# 0.25 [0.0, -0.16, -0.12]
```

The joint with the longer lever arm does more.

**Where it still fails**

If the whole arm is stretched out, all three joints push the hand in the same direction. Then J·Jᵀ can't be inverted either. The spare joint makes such poses rarer. It doesn't abolish them. Damped least squares from Module 4 helps here too.
