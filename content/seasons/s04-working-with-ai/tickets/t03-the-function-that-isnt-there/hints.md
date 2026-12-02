Make a list of every name the PR uses from other modules (anything after `counterweight.`, and every name it imports). Then check each one against the real files.
---
Open `grabby/counterweight.py` and list its `def` lines. Is the function on line 19 one of them? Then look at the `if` on line 18: the heavy rule already exists in `is_heavy`. Does this copy agree with it at exactly 4500 g?
---
Flag line 19: `counterweight.counterweight_for` doesn't exist (the real function is `heavy_counterweight`), so the first heavy parcel crashes with an AttributeError. Flag line 18: `>= 4500` prints stickers on 4500 g parcels, while `is_heavy` says heavy means more than 4500.
