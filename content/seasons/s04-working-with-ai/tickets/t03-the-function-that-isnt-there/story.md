**From:** Rosa (Robotics Engineer)
**Ticket:** REVIEW-403: Review Byte's heavy-lift notice PR

Your slowdown tests caught both broken attempts. `heavy_slowdown` is merged.
Byte has opened a PR that puts a notice on the screen for every heavy lift, so people near the arm know why it is moving slowly. The description says it "double-checked every function name".
AI assistants sometimes call functions that sound perfect and don't exist. Python won't complain until that exact line runs. Probably at 1 a.m. on a Friday, with the line full.
Keep `grabby/counterweight.py` open next to the PR. Check that everything it uses is really there and really does what the PR assumes. Flag only the lines with real problems.
