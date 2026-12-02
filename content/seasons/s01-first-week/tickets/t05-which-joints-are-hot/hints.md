The stub hands back `[]` every time. You need a new list that starts empty and grows as you go through the readings.
---
You need each joint's *number*, which is its position in the list. Loop over positions with `range(len(temps))`, so each pass knows both the position and, through `temps[...]`, the reading.
---
Start a list before the loop. For each position, if the reading there is `TOO_HOT` or above, `append` the position. Hand the list back at the end.
