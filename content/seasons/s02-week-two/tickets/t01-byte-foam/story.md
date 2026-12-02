**From:** Rosa (Robotics Engineer)
**Ticket:** REVIEW-201: Review Byte's packing-foam PR

Week two. As of this morning Byte is a full AI pair programmer, not just autocomplete, and it has already opened its first pull request: packing foam for Grabby's tray. (A *PR* is a proposed change to the code. It gets *merged* into the real code once someone approves it.)

Byte writes code in seconds. It doesn't always check that the code does what the docstrings promise. That's your job now. Nothing merges without a human review.

Read `grabby/foam.py` line by line, and run a real tray through it in your head. Try 2000 g of boxes with 15% foam.

Flag every line that has a real bug. Only those: flagging lines that are fine wastes Byte's time and costs you a bit of XP.
