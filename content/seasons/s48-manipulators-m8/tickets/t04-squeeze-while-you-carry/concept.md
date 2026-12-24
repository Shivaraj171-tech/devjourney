**Internal forces: the squeeze nobody sees**

**Two palms and a ball**

Hold a ball between your palms. Press harder. The ball doesn't move, it doesn't get heavier or lighter, and somebody watching sees no difference. Press less and less, and at some point it falls.

So there is something you can change freely that has no effect on the ball's motion, and yet decides whether you keep it.

**More unknowns than equations**

Work in the plane. Each finger gives a force with two entries, so two fingers give four unknown numbers. For the box to stay in balance, three things must add up: the forces in x, the forces in z, and the moments. As a matrix:

```text
G [f1x, f1z, f2x, f2z]ᵀ = - load            G: 3 rows, 4 columns, the grasp matrix
```

Each column of G says what one newton of one finger force does to the box. Three equations for four unknowns leave one free choice.

In space, with two point fingers, it's six equations and six unknowns, and with three fingers nine unknowns. The idea stays the same, with one catch: two points can't resist a turn about the line that joins them.

**The part the box doesn't feel**

The free choice is the squeeze. Press along the line between the contacts with a force of size s, finger 1 towards finger 2 and finger 2 towards finger 1. G times these forces is zero, for every s. They are called **internal forces**.

So every solution has two parts:

```text
f = (smallest forces that balance the load)  +  s · (squeeze along the line)
```

The first part comes from the pseudo-inverse, Gᵀ (G Gᵀ)⁻¹ (-load). It gives the solution with the smallest sum of squares. It knows nothing about friction, and it happily asks a finger to pull.

**As much squeeze as friction asks for**

A 6 N box, its weight 1.5 cm to the right of the middle, fingers 4 cm left and right of the middle, mu = 0.4. The drag each finger must give, and what happens as the squeeze goes up:

```python
weight, off, half, mu = 6.0, 0.015, 0.04, 0.4
right = weight * (half + off) / (2 * half)      # moments about finger 1
left = weight - right
print("drag: left", round(left, 3), "right", round(right, 3))
for squeeze in (0.0, 4.0, 8.0, 10.4):
    ok = [drag <= mu * squeeze for drag in (left, right)]
    print("squeeze", squeeze, "| left holds:", ok[0], "| right holds:", ok[1])
print("needed", round(max(left, right) / mu, 2))
# Output:
# drag: left 1.875 right 4.125
# squeeze 0.0 | left holds: False | right holds: False
# squeeze 4.0 | left holds: False | right holds: False
# squeeze 8.0 | left holds: True | right holds: False
# squeeze 10.4 | left holds: True | right holds: True
# needed 10.31
```

The finger near the heavy side carries more, and it decides about the squeeze. The other one presses harder than it would need to on its own. It has to, since the pushes must cancel.

**Least, or a bit more**

The code looks for the smallest squeeze that works, by walking up in small steps. For two fingers that is good enough. With many fingers and forces in space, people hand the question to an optimiser: smallest forces, inside all cones, in balance. It is a well-studied kind of problem, and it can be solved fast enough to run in a control loop.

Smallest isn't what you'd send to the hand, though. On the edge of the cone anything unexpected makes the box slip. Add the margin from the last ticket.

And if no squeeze works at all? Then the contacts are in the wrong place. No amount of force repairs that. The next ticket is about it.

**Two questions, never one**

Whoever hands you finger forces, an AI or a colleague, ask two questions. Do they balance the load? Can these fingers give them? The first is a sum, the second is the friction cone, and passing one says nothing about the other. Forces that balance and don't press are fiction. Forces that press well and don't balance send the box across the room.
