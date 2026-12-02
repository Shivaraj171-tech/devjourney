Copy the shape of `test_far_obstacle_keeps_moving`: a new `def test_...():` with a different distance and the answer you expect. CI tries your tests on four broken versions of `must_stop`: (1) Byte's `<` instead of `<=`, so exactly 200 mm doesn't stop; (2) Grabby never stops; (3) Grabby always stops; (4) a typo that stops from 250 mm. For each one, find a distance where the broken version gives a different answer than the real one.
---
Byte's `<` only goes wrong for one distance: exactly 200 mm. The 250 mm typo only goes wrong between 201 and 250 mm. So you need one test right on the edge and one just past it. A test very close to the arm (say 50) guards against the stop disappearing.
---
Add two tests shaped like `test_far_obstacle_keeps_moving`: one that calls `must_stop` with exactly 200 and expects True, and one just past the edge, at 201, that expects False. Give each a name that says what it checks. Don't change `grabby/safety.py`: it's already correct.
