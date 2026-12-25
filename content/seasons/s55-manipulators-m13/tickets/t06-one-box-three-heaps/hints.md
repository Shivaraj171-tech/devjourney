Take five points in a row, 1 cm apart, with a gap of 1 cm. Which ones does the first point reach?
---
`near` is only worked out for `first`. Every point that joins has neighbours of its own.
---
Walk through `heap` with a for loop. For each point, add what is near it to the heap and take that out of `left`. The loop goes on as long as the heap grows.
