**From:** Orbit Orders alerts (paging: you, on-call)
**Ticket:** INC-305: Grabbys freezing between picks during the Friday rush

INC-305 P1. 12:15, busiest day so far. Arms freezing for seconds between picks.
No crashes. Everything gets *slower* as the day goes on. Orders piling up at the end of the line.
Sofia (shift lead), 12:09: bench screen lagging too. It asks `jobs_to_pack` in `grabby/bench.py` for new jobs every few seconds, and the move commands queue up behind it on the same controller.
Read the logs. When the number of jobs doubles, how much does the time grow? The profiler (a tool that measures which line takes the time) has already found the line where the time goes.
Expected: `jobs_to_pack` fast at rush hour, returning exactly what it returns now.
