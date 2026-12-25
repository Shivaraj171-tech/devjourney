**The average of two good ways**

One goes left, one goes right. The average goes straight on, where the post is.

```python
left, right = (0.01, 0.01), (0.01, -0.01)
print([(a + b) / 2 for a, b in zip(left, right)])
# [0.01, 0.0]
```

Any rule that makes squared errors small gives the average, a line and a large network alike.

**Pick one, then stay with it**

Averaging is good against trembling. It is bad between two different plans. So sort first and average then:

1. Take the most similar example. It leads.
2. Keep only the steps that point the same way.
3. Average those.

After the first step to the left, the hand is nearer to the left examples. So it stays with them.

**Do two steps point the same way?**

Use the dot product. It is |a| · |b| · cos(angle), so within 45° means

```text
a · b ≥ cos(45°) · |a| · |b|
```

Large systems don't sort by hand. **Diffusion policies** (Chi and others, 2023) learn the whole spread of good steps and draw one of them.
