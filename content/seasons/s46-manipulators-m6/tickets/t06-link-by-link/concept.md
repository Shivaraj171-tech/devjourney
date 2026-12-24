**Newton-Euler: out along the arm, and back**

**A line of people passing a rope**

Picture people standing in a row, each leaning on the next. To know how hard the first one is pushed you start at the far end. The last one only has their own weight. The one before has their own weight plus the push from the last. And so on, back to the front.

An arm is such a row. The last link needs whatever force its own motion takes. The joint before it supplies that, plus what its own link takes. If you know how every link moves, one walk from tip to base gives every torque.

So there are two walks: **outward** to find the motion, **inward** to add up the forces. That is the recursive Newton-Euler algorithm.

**Outward: how each link moves**

Start at the base, which stands still. Every joint adds its own turning about its axis z:

```text
w     = w_prev + z qd
alpha = alpha_prev + z qdd + w_prev x (z qd)
```

w is the link's angular velocity and alpha its angular acceleration. The last term is there because the axis z itself is swung round by the links before it.

Points on a rigid link accelerate differently. A point r away from the joint has

```text
a_point = a_joint + alpha x r + w x (w x r)
```

The middle part speeds the point up along its circle, the last one pulls it towards the axis. Use it for the centre of mass, and for the next joint, where the next link starts.

**Gravity in one line**

Stand in a lift that starts upwards and you feel heavier. Without a window you couldn't tell a lift accelerating upwards at 9.81 m/s² in empty space from a lift standing on Earth.

The algorithm uses that. Instead of adding a weight to every link it starts the outward walk with the base accelerating **upwards** at g:

```text
a_base = (0, 0, +9.81)
```

From there the ordinary equations carry it to every link, and the weights come out by themselves. Set g to 0 and you have the same arm floating in space, which will be useful in the next ticket.

**Inward: force, moment, and a lever arm**

For each link, Newton and Euler say what its motion takes, about its centre of mass:

```text
F = m a_com                      N = I alpha + w x (I w)
```

Now walk inwards. Let f and n be the force and moment that the **next** link out asks of this one, at the next joint. About this joint, the total is

```text
n_here = N + r_com x F + n + r_next x f
f_here = F + f
tau    = z · n_here
```

The term r_next x f is a lever arm: the next link pulls at the far end of this one, and a force at a distance makes a moment. The bearings take most of n_here. The motor supplies only the part along its own axis z.

**The level arm, by hand**

Two rods held level, upper arm 0.4 m and 2.0 kg, forearm 0.3 m and 1.2 kg. Walk inwards, with and without the lever arm of the forearm's force:

```python
g = 9.81
links = [(1.2, 0.15, 0.3), (2.0, 0.20, 0.4)]   # tip first: mass, centre, length

for with_lever in (True, False):
    f = n = 0.0
    out = []
    for m, r_com, r_next in links:
        F = m * g
        n = r_com * F + n + (r_next * f if with_lever else 0.0)
        f = F + f
        out.append(round(n, 2))
    print("elbow", out[0], "shoulder", out[1], "force on the shoulder", round(f, 2))
# Output:
# elbow 1.77 shoulder 10.4 force on the shoulder 31.39
# elbow 1.77 shoulder 5.69 force on the shoulder 31.39
```

The force on the shoulder is right both times. Only the moment is wrong: 1.2 kg at the end of a 0.4 m link is 4.71 N m that nobody accounts for.

**Three arms you already know**

Newton-Euler code has a dozen places for a small slip, and AI-written versions often have one. So test against answers that come from somewhere else. Standing still, the torques must equal the slope of the potential energy. For the two-link arm, the numbers must match the formulas from tickets 1 to 5, with both joints moving. And a joint with a vertical axis must need no torque to hold still. If all three agree in a few untidy poses, a remaining bug has very few places to hide.
