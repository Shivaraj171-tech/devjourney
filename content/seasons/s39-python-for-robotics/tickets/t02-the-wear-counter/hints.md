Run the checks. The one-way move passes and out-and-back fails. Look at the chart: up 40, down 40. Now work through `travel([0, 20, 40, 20, 0])` by hand. What does `angles[i + 1] - angles[i]` give for each `i`, and what do they add up to?
---
The loop itself is fine. `range(len(angles) - 1)` visits every pair of neighbours, and `i + 1` never runs off the end. The trouble is the moves back down: 20 - 40 is -20, so each one cancels a move out. Wear counts the size of a move, whichever way it went.
---
On the `total +=` line, add the size of each move instead of its signed value. Python has a built-in function that turns -20.0 into 20.0. Wrap the difference in it.
