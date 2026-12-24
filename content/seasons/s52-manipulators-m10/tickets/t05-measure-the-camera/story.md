**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1005: The box says 600, the picture says something else

The data sheet gives f = 600 pixels. I put a board with dots in front of the camera, measured where each dot is, and looked at where it landed. 600 doesn't fit.
Write `fit()` in `see/calibrate.py`. It gets the dots and their pixels and returns the f that fits all of them best. The clicks are off by half a pixel here and there, so no two dots agree exactly.
`error()` is empty too. It says how far off a given f is, in pixels. That number goes into the log.
