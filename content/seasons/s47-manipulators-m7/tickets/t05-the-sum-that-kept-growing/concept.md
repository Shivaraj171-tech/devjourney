**Integral action, and what windup does to it**

**Turning the tap in a strange shower**

You step into a shower you don't know. Too cold, so you turn the tap a bit. Still too cold, a bit more. You keep turning as long as it's cold, and stop when it's right. You never needed to know the boiler, or the pipes. Your hand remembers how far you've turned.

Now imagine the hot water takes a minute to come. You keep turning. When it arrives the tap is wide open, and you jump out.

This ticket is about both halves of that story.

**A sum that learns the weight**

Add up the error over time, and give it a gain:

```text
tau = kp e - kd qdot + g(q) + ki · (sum of e dt)          e = q_goal - q
```

With the P and D parts this makes **PID control**. Suppose the arm rests with an error left. Then the sum grows, the torque with it, and the arm moves. So the arm can only rest where e = 0. At that point the sum stops changing, and ki times the sum is exactly the torque that the box needs. The controller has weighed the box without being told.

The price is a slower, more nervous loop. Too much ki makes the arm swing, and in the end unstable. For one joint with inertia J the limit is ki < kp kd / J.

**At the limit**

Every motor has a maximum torque. On a big move kp e alone asks for more than that, and the motor gives what it has. It is **saturated**.

While that lasts, the sum gets fed with large errors, tick after tick. The torque doesn't change, since it is at its maximum already. The sum grows into a huge number that has nothing to do with the box. This is **windup**.

Then the arm reaches the goal. The error is zero, and the sum still says "push". It only shrinks when the error is negative, which means that the arm has to go past the goal and stay there long enough to undo what was piled up.

**One lift, two ways to add**

One joint, a weight of 8 N m the controller knows nothing about, and a motor limit of 20:

```python
def lift(hold_sum):
    q, v, total, top = 0.0, 0.0, 0.0, 0.0
    for _ in range(12000):
        e = 2.0 - q
        wanted = 40 * e - 12 * v + 50 * total
        given = max(-20.0, min(20.0, wanted))
        stuck = wanted != given and e * wanted > 0
        if not (hold_sum and stuck):
            total += e * 0.001
        v += 0.001 * (given - 8.0) / 0.9
        q += 0.001 * v
        top = max(top, q)
    return round(top - 2.0, 2), round(q, 3), round(50 * total, 2)

for name, hold in (("always add", False), ("wait at the limit", True)):
    past, end, learned = lift(hold)
    print(name, "| past the goal:", past, "| ends at", end, "| learned", learned, "N m")
# Output:
# always add | past the goal: 0.59 | ends at 2.0 | learned 8.0 N m
# wait at the limit | past the goal: 0.19 | ends at 2.0 | learned 8.0 N m
```

Both end on the goal and both learn the 8 N m. One of them takes a long detour.

**When to wait, and when not**

The rule in this ticket has two conditions. The motor is saturated, **and** the error asks for more in the same direction. The second one matters. Suppose that the motor is at its upper limit but the arm is already past the goal. The error is now negative, and adding it makes the sum smaller. That is what we want, so the sum has to be allowed to move.

This is called conditional integration, or clamping. There are other ways: letting the clipped-off part flow back into the sum (back-calculation), or limiting the size of the sum. Real controllers have at least one of them.

**Make it hit the limit**

Integral code from an AI usually passes a small, tidy step. Ask for a move so large that the motor saturates, and look at the overshoot. Then hold the joint against its limit for two seconds, put it on the goal and read the torque: it shouldn't have a memory of those two seconds. Last, check that it still does its real job. With a box the model doesn't know, the error must go to zero, and with ki = 0 it must not.
