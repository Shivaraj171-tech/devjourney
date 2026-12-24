Two things are off. First, the speed ratio: the base covers its whole turn in 2 seconds, but how evenly? Look at the chart for the planned move. Second, the stretch: if every speed is 4 times too high, how many times longer must the move take?
---
The speed ratio must come from the worst moment, not from start to end. The loop over triples of samples already visits every moment for the acceleration. For the stretch: k times longer divides speeds by k and accelerations by k². Only one of the two ratios needs a square root.
---
Inside the loop, measure each joint's speed by a central difference (the sample after minus the sample before, over two ticks), divide by its limit and keep the largest. In `stretch`, take the largest of 1, the speed ratio as it is, and the square root of the acceleration ratio.
