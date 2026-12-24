**Module 9 on one page: moving around obstacles**

**From a pose to a move**

A link touches a post when the nearest point of the link is closer than the post's radius plus half the link's thickness. Hold t between 0 and 1, because links have ends. A move is free when the arm is free at poses so close together that nothing fits between them.

**The map**

In configuration space the whole arm is one dot, and a post becomes a band of forbidden poses. Planning means getting the dot across without touching a band.

**Three ways to plan**

```text
potential field   goal pulls, posts push      quick, can get stuck
A*                smallest g + h on a grid    shortest on the grid, few joints only
RRT               random tree, short branches many joints, kinks, not the shortest
```

**From a plan to a drive**

```text
shorten     jump to the furthest pose a free move reaches
margin      error + speed · reaction + speed² / (2 · deceleration)
round       cut the corners, then check the rounded path
```

**What broke, ticket by ticket**

A link without ends. A move seen in five photos. A push with the wrong sign. A search that forgot the way behind it. A braking distance in seconds. And a check that looked at the plan while the arm drove something else.

**Checking a planner from an AI**

Put a post beyond the hand, a thin post beside a long move, and a wall open at one end. Then check the path the motors get.
