**Quintic polynomials: smooth down to the acceleration**

**The lurch you feel in a lift**

Stand in a lift. You don't feel its speed at all. You feel it start and stop: that is acceleration, a push through the floor. A push that builds up gently is comfortable. A push that switches on in an instant is a jolt.

A motor is the same. Its torque follows the acceleration, so a step in acceleration is a step in torque, and the gearbox answers with a clunk. The cubic from ticket 2 has no step in speed, but its acceleration jumps from 0 to 6D/T² the moment it starts.

**Six conditions, one row each**

To control the acceleration as well, ask for position, speed and acceleration at both ends. Six conditions need six coefficients:

```text
x(t)   = c0 + c1 t + c2 t² +   c3 t³ +    c4 t⁴ +    c5 t⁵
x'(t)  =      c1  + 2 c2 t + 3 c3 t² +  4 c4 t³ +  5 c5 t⁴
x''(t) =            2 c2   + 6 c3 t  + 12 c4 t² + 20 c5 t³
```

Write each condition as a row. At t = 0 only one term survives in each, so the rows are nearly empty: c0 = x0, c1 = v0, and 2 c2 = a0. At t = T every term counts. Six rows, A c = b, and `solve` does the rest.

**The rest-to-rest quintic**

Start and stop at rest with no acceleration at either end, distance 1, duration 1, and the system gives

```text
s(τ) = 10 τ³ - 15 τ⁴ + 6 τ⁵          τ = t / T
```

It begins with τ³, so position, speed and acceleration all leave zero gently. It is a common default for moves that aren't in a hurry. The price is a higher peak speed than the cubic: 15/8 = 1.875 times the average, against 1.5. A gentle start has to be made up for in the middle.

**A start that is already accelerating**

From 0 to 1 in one second, with an acceleration of 2 at the moment the plan changes. The polynomial with c2 = 1 and the one with c2 = 2, checked at both ends:

```python
def at(c, t):
    x = sum(k * t ** i for i, k in enumerate(c))
    v = sum(i * k * t ** (i - 1) for i, k in enumerate(c) if i >= 1)
    a = sum(i * (i - 1) * k * t ** (i - 2) for i, k in enumerate(c) if i >= 2)
    return x, v, a

right = [0, 0, 1, 7, -12, 5]
wrong = [0, 0, 2, 4, -9, 4]
print(at(right, 0), at(right, 1))
print(at(wrong, 0), at(wrong, 1))
# Output:
# (0, 0, 2) (1, 0, 0)
# (0, 0, 4) (1, 0, 0)
```

Both arrive at 1, at rest. Only the first one starts with the acceleration that was asked for. The second starts with 4.

**Changing the plan mid-move**

To retarget, evaluate the old polynomial now: position, speed, acceleration. Feed those three into a new quintic as its start conditions, with the new goal as its end. All three agree at the switch, so the motor can't tell that the plan changed.

Give the new move enough time. A goal that jumps far away with little time left still produces a smooth curve, only one that asks for enormous speeds in the middle. The polynomial doesn't know the motor's limits. Ticket 4 does.

**Six numbers in, six numbers out**

Ask an AI for a quintic and it may set the system up from memory, with a 1 where the 2 belongs, or 6T where 12T² belongs. Rest-to-rest hides mistakes in the acceleration rows, because the right-hand sides are zero. Test with all six conditions different from zero. Evaluate the result at 0 and at T and compare all six numbers. It takes four lines and doesn't depend on how the coefficients were found.
