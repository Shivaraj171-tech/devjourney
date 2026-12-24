On the empty map the code passes. On the map with bands it finds a way that is free but too long. What does it know about the steps it has already walked?
---
The queue is sorted by its first number. Right now that number is only the guess for the rest of the way.
---
In the line with `heappush` inside the loop, the first number should be the steps walked to `nxt` plus the guess from `nxt`.
