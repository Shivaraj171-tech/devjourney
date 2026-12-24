**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-906: Six joints, no map

The real arm has six joints, and nobody draws a map with six axes. So we feel our way instead. Throw a dart at random, grow a branch a little towards it, repeat until a branch reaches the goal.
`plan/tree.py` throws the darts and reads the way back at the end. The part that grows one branch, `grow()`, is empty.
We test it with two joints, so you can see the tree. Not a line of it would change for six.
