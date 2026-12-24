**How hard to squeeze**

**Carrying a stack of books**

Press a row of books together between your hands and lift it off the shelf. Nothing is under the books in the middle. Press less, and they drop out.

Now lift the row quickly. The books in the middle try to stay where they are, and you have to press harder to take them along. In a lift that starts to go down again, it's the opposite: they feel lighter.

**Two fingers, two drags**

Two fingers press on opposite sides, each with a normal force N. The pushes cancel. Each finger can drag upwards with at most mu N, so together

```text
2 mu N  >=  m g            so            N  >=  m g / (2 mu)
```

This is for a box at rest. For 0.5 kg and mu = 0.4 that is 6.1 N per finger.

Read the formula backwards and it tells you which friction you need for a given squeeze: mu >= m g / (2 N). A gripper with slippery pads has to press hard. A gripper that may only press softly needs good pads.

**And now with a move**

During the lift the box accelerates upwards with a. Newton's second law for the box: friction minus weight is m a. So friction has to give m (g + a):

```text
N  >=  m (g + a) / (2 mu)
```

Take the largest a of the whole move. For Module 5's quintic from rest to rest over a height h in T seconds that is 10/sqrt(3) · h / T², about 5.8 h / T². Half a metre in 0.6 s gives 8.0 m/s², nearly another g. Half the time means four times the acceleration.

Sideways moves count too. A box that is swept to the side pushes on the fingers in that direction, and the next tickets have the tools for it.

**The same box, three lifts**

Half a kilo, mu = 0.4, half a metre up. What each lift needs, and whether 6.5 N is enough:

```python
g, mass, mu, height = 9.81, 0.5, 0.4, 0.5
for seconds in (4.0, 1.0, 0.6):
    a = 10 / 3 ** 0.5 * height / seconds ** 2
    need = mass * (g + a) / (2 * mu)
    print(seconds, "s: a =", round(a, 2), "m/s², squeeze", round(need, 2), "N", "| 6.5 N holds:", need <= 6.5)
# Output:
# 4.0 s: a = 0.18 m/s², squeeze 6.24 N | 6.5 N holds: True
# 1.0 s: a = 2.89 m/s², squeeze 7.94 N | 6.5 N holds: False
# 0.6 s: a = 8.02 m/s², squeeze 11.14 N | 6.5 N holds: False
```

At 4 seconds the acceleration hardly matters, and a few percent of reserve cover it. That is how a missing term survives the bench: the lift there was slow, and the reserve hid it.

**How much more than needed**

Nobody knows mu exactly. The box may be dusty, or a bit heavier than the label says. So the squeeze gets a **margin**, a factor like 1.5 or 2 on top of what the formula gives.

A margin is for what you don't know. It isn't a place to hide what you do know, like the acceleration. If the known part is missing, the margin gets eaten by it, and nothing is left for the dust.

There is a limit on the other side, too: the box can only take so much. When the force that friction needs is more than the box can bear, the way out is better pads, a slower move, or a grasp from below.

**Check both sides of the number**

A grip force from an AI can be wrong in two directions, and tests usually look at one. Does the box stay in the fingers during the fastest move? And is the force no bigger than it has to be? A function that returns 500 N passes the first test every time. So compare with the exact limit: a tiny bit less must slip, and a tiny bit more must hold.
