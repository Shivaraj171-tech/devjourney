**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-602: Shoulder drive tuned for the wrong arm

Next question: how hard is the arm to get moving? For one joint that's its moment of inertia, and the shoulder drive wants the number for the pose the arm is in.
`dyn/inertia.py` gives the same answer for every elbow angle, 0.92 kg m². Stretched out that's right. With the forearm folded back the real value is about 0.35. The drive gets told the arm is more than twice as sluggish as it is, pushes accordingly, and the shoulder snaps.
Folding the elbow has to make a difference. You can feel it on an office chair.
In the 3D view the arrow d runs from the shoulder to the forearm's centre of mass. Watch what it does as the arm folds, then look at the chart.
