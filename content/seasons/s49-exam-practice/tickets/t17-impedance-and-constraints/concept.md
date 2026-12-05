**Force control**

Impedance control makes the end effector behave like M ẍ + B ẋ + K (x - x₀) = F_ext. Against a surface, the contact force is set by K and how far x₀ sits behind it. Admittance control is the dual: measure force, command a motion.

Natural constraints come from the task (no motion into a wall, no force along a frictionless one). Artificial constraints are the ones you choose in the remaining directions. A hybrid controller's selection matrix S splits the directions between a position loop and a force loop.
