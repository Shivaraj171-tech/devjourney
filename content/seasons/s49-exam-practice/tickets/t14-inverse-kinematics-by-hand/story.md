**From:** Rosa (Robotics Engineer)

The packing line gives Grabby a spot on the table, not joint angles. Working backwards from where the tip must be to the joint angles is inverse kinematics. For two links it's one triangle, the law of cosines and atan2, and there are two answers.
