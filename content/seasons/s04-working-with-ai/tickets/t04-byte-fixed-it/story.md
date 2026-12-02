**From:** Leo (Customer Support)
**Ticket:** BUG-404: "Heavy parcel for Mckenzie!"

Timeline, for the record. After your review, Byte rewrote the heavy-parcel sticker with the real `heavy_counterweight`, and Rosa merged it with a few tests. Then I reported that customers who type their name in lowercase got stickers saying "Heavy parcel for sam!". Byte fixed that in one line and told everyone.
Now Ms McKenzie has written in, with a photo of her sticker. Her words: "It is McKenzie. Capital K. It has been McKenzie for 300 years." Our two-part names are getting squashed too.
Byte's fix made the "sam" test pass, and it never ran the tests we already had. Please fix `display_name` in `grabby/stickers.py` so the new test AND all the old ones pass.
