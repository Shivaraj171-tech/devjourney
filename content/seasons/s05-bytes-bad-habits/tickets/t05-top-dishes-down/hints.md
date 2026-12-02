Read the traceback's last line again: it isn't about a number at all, it's about unpacking. Line 25 tries to split each thing `top_picks` returns into `label, count`. So what does `top_picks` return right now? Try `sorted({"eggs": 2, "nuts": 5})` in your head.
---
`sorted(counts, ...)` only sorts the dictionary's keys, so you get plain labels, not pairs. Sort `counts.items()` instead: that gives `(label, count)` tuples. Then you need a key function that says how to order two pairs: biggest count first, and A-Z on a tie.
---
Two pieces. `top_picks` sorts `counts.items()` (not `counts`) with a `key=` function, then keeps the first `n`. That key function takes one `(label, count)` pair and returns a tuple: its first item makes big counts come first (what does negating a number do to the order?), and its second item breaks ties A-Z.
