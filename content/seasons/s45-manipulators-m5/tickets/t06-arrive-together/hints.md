Compute "how fast may s go?" for each joint on its own: its speed limit divided by its distance. Which joint gives the smallest answer on this move, and which joint does the code ask?
---
Every joint puts a ceiling on ds/dt, and s has to stay under all of them, so take the lowest ceiling. The same goes for the acceleration, and it may be a different joint that sets that one.
---
Replace the "slowest" lookup with a minimum over the joints of limit divided by distance, once for speed and once for acceleration. Leave out joints whose distance is zero (or below about 1e-12): they set no ceiling, and you can't divide by their distance.
