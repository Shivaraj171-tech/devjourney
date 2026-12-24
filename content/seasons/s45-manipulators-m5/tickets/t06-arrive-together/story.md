**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-506: Base drive over its limit, again

One joint, one trapezoid: done. Grabby has three joints with three distances and three sets of limits, and they have to start together and stop together, or the arm takes a different route every time somebody changes a limit. So all joints share one s(t), and the limits on s come from the joints.
`traj/sync.py` lets the joint with the furthest to go set the pace. On this move that's the elbow, which is also the fastest joint we have. The base only turns 0.9 rad, but it carries the whole arm and its limit is 0.8 rad/s. It gets told to do 1.41.
The chart shows each joint's speed as a share of its own limit. Exactly one of them should touch 1.
