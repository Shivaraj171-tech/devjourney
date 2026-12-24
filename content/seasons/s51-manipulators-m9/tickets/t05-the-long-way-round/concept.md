**Search instead of rolling**

On the map, start and goal are two squares. A search keeps a list of squares it could go to next, takes the most promising one, adds its free neighbours, and goes on until it takes the goal.

**Which square is the most promising?**

```text
g = steps walked from the start to here
h = steps still to go, guessed: |rows| + |columns| to the goal
f = g + h
```

**A\*** (say "A star") takes the square with the smallest f. It counts the past and guesses the future.

**What each half does alone**

With g only, it finds the shortest way but looks in all directions. With h only it rushes towards the goal, runs into the band and follows it, however long the detour gets. This is called greedy search. It finds a way, and often a long one.

**The guess must never be too big**

If h is never more than the real distance, A\* is certain to return a shortest way. Rows plus columns is safe here, since the search moves one square at a time and black squares only make the way longer.

```python
g, h = 12, abs(20 - 14) + abs(27 - 3)
print(g + h)   # 42
```

**Test with a trap**

On an empty map greedy search is right too. Put a wall between start and goal that is open at one end.
