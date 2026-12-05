**From:** Rosa (Robotics Engineer)

Grabby's new shoulder controller holds the arm a few degrees low, and when we turn the damping down to make it snappier, it overshoots. Both are textbook: a PD loop fighting gravity, and a second-order system with too little damping. We'll fix it on paper first.
