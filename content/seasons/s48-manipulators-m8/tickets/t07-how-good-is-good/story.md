**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-807: Grasp scores depend on who writes down the box

Closure says yes or no. When the planner has ten grasps that all say yes, I want the best one, so we need a number.
`grasp/quality.py` has the usual one, epsilon: how large a knock, from the worst side, can one newton of finger push still answer? For a tall carton with two fingers and a thumb I'd expect about 0.4 when the two fingers are 5 cm off the middle. It says 0.04.
Then Maya entered the same carton in millimetres. Now it is 0.5. It is the same carton.
In the chart the two fingers move apart. The second line comes from trying thousands of directions by brute force, and yours should lie on it.
