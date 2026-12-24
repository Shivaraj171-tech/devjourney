Read Sofia's request at the top of `grabby/pendant_line.py`, then go through `pendant_message` line by line. For each line ask: which part of the request is this for? Make a list of the lines with no answer.
---
Byte added three extras: the weekend kilo (the `weekday` parameter and `WEEKEND_...` constants), a first-lift kilo (`FIRST_LIFT_EXTRA_KG`, plus the `grippers_seen` list, which remembers grippers between calls, so the same job shows a different weight the second time) and the "HEAVY!" wording. All three come out, constants included.
---
What's left is two lines in the function body: the first gets `kg` from `payload_kg(job, foam_percent)`, the second returns the message. Write the return line yourself, in the exact words of Sofia's example.
