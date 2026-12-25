**Whose speed do you want?**

The post is in the way of the **elbow**. So the wish begins as a speed of the elbow, pointing away from the post, the closer the harder.

Then it has to become joint speeds. For that you need the Jacobian of the elbow: how each joint moves **that** point. Joint 3 sits in the second elbow itself, so its column is zero.

**From an arrow to joint speeds**

A quick and simple way: turn each joint according to how much it moves the point along the wanted arrow. That is Jᵀ times the arrow, as with forces in Module 3.

```python
J = [[-0.2, 0.1, 0.0], [0.5, 0.3, 0.0]]
arrow = (0.0, 1.0)
print([x * arrow[0] + y * arrow[1] for x, y in zip(*J)])
# [0.5, 0.3, 0.0]
```

It gives the right direction. The size is set by the factor `push`.

**Why nobody was listening**

Build the wish from the **hand's** Jacobian, and it consists of nothing but things the hand notices. `with_wish` takes off all of that, and nothing is left. Not a hundredth.

That is a useful test for any wish: without a job, does it move the point it is about?
