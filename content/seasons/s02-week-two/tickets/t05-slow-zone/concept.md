**Reviewing diffs**

When a pull request changes existing files, you usually see a *diff*: only the lines that changed, with a little context around them. Lines starting with **+** were added, lines with **-** were removed, and lines with a space didn't change.

It's like "track changes" in a shared document: you don't reread the whole report, you check each crossed-out and inserted bit, and ask whether it belongs there.

```
 def pre_move(weights, distance_mm):
     ok = not overloaded(weights)
-    ok = ok and not must_stop(distance_mm)
     return ok
```

A single **-** line, and suddenly nothing stops the arm for an obstacle. The code still runs and looks tidy, which is exactly why it's easy to wave through.

For each **+** or **-** line, ask: is this part of what the description says the PR does? If yes, is it correct? If not, why is it here?

**While I was in there.** The riskiest lines are often the small "while I was in there" changes next to the main feature. Nobody is looking for bugs there, so give them as much attention as the new code.
