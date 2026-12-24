Follow one goal. `send` returns at once. What does the code do before it sends the next?
---
After sending, loop while `server.status(goal_id)` is "active" and let time pass inside that loop. Then look at the final status.
---
When the final status isn't "succeeded", return f"goal {i} {status}" right away, without sending the rest.
