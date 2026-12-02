Run the checks and read the `TypeError`. Which variable is `None` on the `return` line of `pick_message` when the label is `springs`?
---
`find_slot` hands back `None` on purpose: that is how it says a label is missing. `pick_message` needs to notice that case before it builds the picking message.
---
At the start of `pick_message`, after finding the slot, check whether it `is None`. If so, hand back the not-on-the-shelf message built from `label`.
