**Forward dynamics: from torques to motion**

**The question a simulator asks**

Inverse dynamics is the planner's question: I want this motion, what will it cost? **Forward dynamics** is nature's: these are the forces, what happens now?

A real arm answers it all the time without computing anything. A simulator has to compute it, thousands of times per simulated second. The equation is the same one, read from the other end:

```text
M(q) qddot = tau - C(q, qdot) qdot - g(q)
```

On the right is what's left of the motor torques after paying for gravity and for moving. That leftover is what accelerates the arm.

**Why dividing doesn't work**

For a single joint you divide the torque by the inertia. For two joints the equations are

```text
M11 qddot1 + M12 qddot2 = left1
M21 qddot1 + M22 qddot2 = left2
```

Each has both unknowns. Dividing left1 by M11 pretends M12 is 0, so that the joints don't feel each other. They do: throw a ball while standing on a skateboard and you roll backwards.

Solve the equations **together**. Gaussian elimination from Module 3 does it for any number of joints. And since M is never singular, there is always exactly one answer.

**One newton metre at the elbow**

The two-link arm stretched out, gravity already paid for, and 1 N m extra at the elbow:

```python
M = [[0.9217, 0.23], [0.23, 0.08]]
left = [0.0, 1.0]

det = M[0][0] * M[1][1] - M[0][1] * M[1][0]
together = [(M[1][1] * left[0] - M[0][1] * left[1]) / det, (M[0][0] * left[1] - M[1][0] * left[0]) / det]
alone = [left[i] / M[i][i] for i in range(2)]
print("solved together", [round(a, 1) for a in together])
print("divided", [round(a, 1) for a in alone])
print("check", [round(sum(m * a for m, a in zip(row, together)), 6) + 0.0 for row in M])
# Output:
# solved together [-11.0, 44.2]
# divided [0.0, 12.5]
# check [0.0, 1.0]
```

The forearm accelerates more than three times as hard as dividing suggests, because the upper arm doesn't hold its end still. It is kicked the other way.

**Subtract first, then solve**

Keep an eye on units. tau, C qdot and g are torques, in N m. Subtract those from each other. M turns accelerations into torques, so solving with M turns the leftover torque into an acceleration, in rad/s².

```text
left  = tau - bias            N m
qddot = solve(M, left)        rad/s²
```

Doing it in the other order subtracts N m from rad/s². Python won't object. Writing the unit at the end of each line, as above, catches this kind of mistake faster than any debugger.

In practice nobody computes the inverse of M. Solving is quicker and more accurate.

**Two functions that undo each other**

Forward and inverse dynamics are opposites. Pick any state and any acceleration, compute the torque, feed the torque to forward dynamics, and the acceleration must come back:

```text
acceleration(q, qdot, torques(q, qdot, qddot)) = qddot
```

This test needs no reference numbers and works for any arm. It has one blind spot. If both functions use the same wrong M, they still undo each other. The energy check doesn't share that weakness: a falling arm without motors or friction can swap potential for kinetic energy, and the sum has to stay.

**Drop it and watch the energy**

When an AI writes a dynamics engine, run the cheapest experiment first. Hold torque: does the arm stay still? Motors off: does the energy stay flat over a short fall? Push one joint: do the others react? None of these needs a robot or a reference. The version in this ticket passes the first and fails the other two.
