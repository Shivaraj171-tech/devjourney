Find the two samples in the log where joint 1 goes from 177.6° to -179.4°. As poses, how far apart are those? And as numbers, which is what the interpolator between samples works with?
---
The angles are only known up to whole turns. Pick, for every sample, the version that is closest to the sample before it. Take the difference to the previous angle, wrap THAT into (-180°, 180°], and add it on (the lesson's "Nearest version of the same angle").
---
In `continuous`, the line in the loop should build each new angle from the previous OUTPUT sample, out[-1], plus the wrapped difference between the reported angle and that one. `wrap` is already imported. The rest of the file can stay.
