**A point measured in one frame, needed in another**

A position p₁ measured along x1, y1, z1 is a list of three distances along frame 1's axes. To use it in frame 0 you can't just add it to o1: first turn it into frame 0's axes.

```text
p₀ = o1 + R₀₁ p₁        (the same as T₀₁ [p₁; 1])
```

R₀₁ p₁ = (first entry)·x1 + (second entry)·y1 + (third entry)·z1: walk each distance along its own axis of frame 1.

Orientation follows the rule from the last ticket: a turn about a fixed (base) axis pre-multiplies, a turn about the object's own axis post-multiplies. When the two axes coincide, as with a vertical turn of a box whose z is vertical, both give the same answer, but the exam wants you to say which rule you used.
