**From:** Rosa (Robotics Engineer)
**Ticket:** FEAT-402: Tests before Byte's slowdown goes live

Sofia's handbook now says what the code really does. Thanks.
Next: heavy trips should also move slower, so the arm doesn't swing a 6 kg tray at full speed. I wrote the rules down in SPEC-41, at the top of `grabby/slowdown.py`.
Byte generated `heavy_slowdown` three times this morning. Every time it said "Fixed." Attempt 3 is in `grabby/slowdown.py`. I'm not merging it on Byte's word.
Write tests in `team_tests/test_slowdown.py` straight from the spec, not from Byte's code. CI runs them against the real version and against Byte's earlier attempts. The right one must pass. The wrong ones must get caught.
