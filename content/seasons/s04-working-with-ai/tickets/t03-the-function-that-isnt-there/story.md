**From:** Rosa (Robotics Engineer)
**Ticket:** REVIEW-403: Review Byte's heavy-parcel sticker PR

Your slowdown tests caught both broken attempts. `heavy_slowdown` is merged.
Byte has opened a PR that prints a sticker on every heavy parcel, so customers know Grabby took extra care with it. The description says it "double-checked every function name".
AI assistants sometimes call functions that sound perfect and don't exist. Python won't complain until that exact line runs. Probably at 1 a.m. on a Friday, with the line full.
Keep `grabby/counterweight.py` open next to the PR. Check that everything it uses is really there and really does what the PR assumes. Flag only the lines with real problems.
