**The arm as one dot**

In the cell an arm is a bent shape among round posts, and hard to steer. Now draw another picture. Put the shoulder angle on one axis and the elbow angle on the other. Every pose of the arm is one dot on that map. This is **configuration space**, or C-space.

**A post turns into a strange island**

Ask `hits` for every square of the map and paint it black where the answer is yes. A small round post becomes a long, slanted band. It looks nothing like the post, because it shows every pose in which some part of the arm touches it.

**A move is a line on the map**

Moving the joints draws a line. A free move is a line that stays on white. So all of planning turns into one question. How do you get a dot across a map without touching black?

**Degrees and squares**

The map has squares of 6°. Row and column have to become angles, and the first row isn't 0 here.

```python
ELBOW_MIN, STEP = -114, 6
print([ELBOW_MIN + row * STEP for row in (0, 1, 19)])   # [-114, -108, 0]
```

**More joints, more axes**

Six joints need a map with six axes. At 60 squares per axis that is 60⁶, about 47 billion squares. Nobody fills that in. Ticket 6 has the way out.
