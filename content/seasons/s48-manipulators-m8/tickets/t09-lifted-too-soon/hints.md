Look at the finger force in the log at the moment the lift starts, and compare it with the force the box needs. How long do the fingers take to get there?
---
In `close` the arm stands still, so "arrived" is true at once. That tells you about the arm. Which of the arguments tells you about the fingers? The `open` phase already waits for them.
---
The `close` phase is done when `force` has reached `needed`. Compare those two there, and leave the other phases alone.
