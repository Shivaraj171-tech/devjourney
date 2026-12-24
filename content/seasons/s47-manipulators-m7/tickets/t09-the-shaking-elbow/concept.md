**Gains, ticks and light joints**

**Steering with your eyes shut**

Drive along a straight road, but open your eyes only once a second. You see that you're a bit to the left, so you steer right, and hold that until the next look. If you steer gently it works. If you steer hard, you are off to the right by the next look, so you steer hard left, and so on. You are swinging from side to side, and every single correction made sense.

A digital controller drives like this. It looks at the joint, picks a torque, and holds it until the next tick. In between it's blind.

**What the damper takes in one tick**

Look at the damper alone. At speed v it gives the torque -kd v, and holds it for dt seconds:

```text
v_next = v - (kd / J) v dt = (1 - kd dt / J) v
```

So **kd dt / J** is the share of the speed that is taken away in one tick. At 0.16 the joint keeps 84%, and slows down smoothly. At 1 it stops dead in one tick. At 1.5 it is thrown back at half the speed, and the direction flips with every tick. Above 2 it comes back faster than it was, and the motion grows until the motor hits its limit.

With the spring in the loop, trouble starts a little before 2. Stay well below 1.

**The light joints decide**

The heavy shoulder and the light elbow run on the same clock. For a given kd the share is largest where J is smallest. In our arm M has 0.36, 0.44 and 0.0365 kg m² on its diagonal. A damper made for 0.44 is twelve times too strong for the elbow.

That is what the formula from the first ticket prevents, if you let it. With kd = 2 zeta wn J for each joint, the share is 2 zeta wn dt, and J is gone from it. One choice of wn is then safe for all joints, or for none.

It also shows how far you can go. With dt = 4 ms and zeta = 1, wn = 20 rad/s gives 0.16. A wn of 100 gives 0.8, and is asking for trouble.

**One damper, four inertias**

The same PD gains, made for a joint of 0.44 kg m² at wn = 20, on lighter and lighter joints, with 4 ms ticks:

```python
kp, kd, dt = 0.44 * 20 ** 2, 2 * 20 * 0.44, 0.004

for J in (0.44, 0.10, 0.05, 0.036):
    q, v, flips, last = 0.2, 0.0, 0, 0.0
    for k in range(200):
        tau = max(-30.0, min(30.0, -kp * q - kd * v))
        if k >= 150 and tau * last < 0:
            flips += 1
        last = tau
        v += dt * tau / J
        q += dt * v
    print("J", J, "share", round(kd * dt / J, 2), "flips in the last 0.2 s:", flips, "still off by", round(abs(q), 3))
# Output:
# J 0.44 share 0.16 flips in the last 0.2 s: 0 still off by 0.0
# J 0.1 share 0.7 flips in the last 0.2 s: 0 still off by 0.0
# J 0.05 share 1.41 flips in the last 0.2 s: 0 still off by 0.0
# J 0.036 share 1.96 flips in the last 0.2 s: 50 still off by 0.001
```

Nothing changes about the code or the gains. Only the joint gets lighter, and between a share of 1.4 and 1.96 it starts to shake for good.

**And on a real arm**

Real joints are worse than this model. The measured speed is noisy, or late by a tick. Torque takes a moment to build up. Gearboxes and links bend a little. Each of these eats some of the margin, so a share that looks fine on paper may rattle on the floor. That is a reason to leave a lot of room.

And there is one more thing that the formula doesn't see: M changes with the pose. Work out the gains for the pose with the smallest inertia, or work them out again as the arm moves. Computed torque does the second one by itself, since M(q) is in it at every tick.

**Test at the real tick**

Code from an AI usually gets tested in a simulation with a nice small time step. Ask for the time step of the machine it will run on, and test with that one, torque held for the whole tick. Then compute kd dt / J for every joint, in the pose where it is lightest. It takes one line and no simulation at all, and it would have stopped this incident at the review.
