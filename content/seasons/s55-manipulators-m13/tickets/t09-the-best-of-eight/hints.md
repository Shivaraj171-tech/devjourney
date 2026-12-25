At the moment there is one guess, the angle 0. Which angles lie evenly around the circle for `starts` guesses?
---
Make a list of settled poses, one per guess, and choose with `min` and `miss` as its key.
---
The angles are 2π · k / starts. After choosing, compare the miss of the best pose with `limit` and return None if it is larger.
