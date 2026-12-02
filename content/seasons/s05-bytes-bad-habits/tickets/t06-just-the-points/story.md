**From:** Sofia (Shift Lead)
**Ticket:** FEAT-506: "Label: 2 kg" on Grabby's screen

I asked Byte for ONE line on Grabby's screen after each job: the weight printed on the shipping label, using the number we already print. Byte's draft in `grabby/label_screen.py` does that. It also adds an extra kilo at weekends, an extra kilo on every customer's first parcel and a "HEAVY!" warning for big parcels.
None of that was agreed. The operators check the screen against the printed label, and with those extras the two would disagree. I'd be the one explaining that to the van drivers.
Rosa's verdict: "Small, reviewable changes. Ship what was asked. Extras get their own ticket."
Please make `label_message` do exactly what my request in the file says, and nothing more. Byte has offered a trimmed version too, if you want to check it.
