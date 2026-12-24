For the 0.2 rad nudge, work out how long the arm takes to reach 2 rad/s at 8 rad/s², and how far it has travelled by then. How much distance is left for braking?
---
A long move speeds up, cruises and brakes. A short one never reaches vmax, so there is no cruise and the speed plot is a triangle. The two halves each cover D/2, which gives the peak speed (the lesson works it out). The switch-over distance is vmax² / amax.
---
Before the existing lines in `profile`, handle D below vmax² / amax. The peak speed is the square root of D times amax, the ramp takes that speed divided by amax, and the whole move takes two ramps. `sample` needs no change.
