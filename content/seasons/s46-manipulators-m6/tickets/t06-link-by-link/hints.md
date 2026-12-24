Hold a bag with a stiff arm. Your shoulder feels the bag's weight, and it feels something else as well. Which of the two does the inward pass leave out when it moves from the elbow to the shoulder?
---
A force f that acts at a point r away from the joint has a moment r x f about that joint. The code does this for the link's own force at its centre of mass. The force from the next link acts at the next joint, and `to_next` is the vector to there.
---
In the inward loop, the line that adds up n needs one more vector: the cross product of `to_next` with the force f handed over by the next link. Keep the order of the two lines, because n must use the old f.
