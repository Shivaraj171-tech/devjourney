**From:** Sofia (Shift Lead)
**Ticket:** FEAT-506: "Payload: 2 kg" on Grabby's screen

I asked Byte for ONE line on Grabby's screen after each job: the payload, exactly as the teach pendant shows it, using the number we already work out. Byte's draft in `grabby/pendant_line.py` does that. It also adds an extra kilo at weekends, an extra kilo on every gripper's first lift and a "HEAVY!" warning for big payloads.
None of that was agreed. The operators check the screen against the pendant before a lift, and with those extras the two would disagree. I'd be the one explaining that to the night shift.
Rosa's verdict: "Small, reviewable changes. Ship what was asked. Extras get their own ticket."
Please make `pendant_message` do exactly what my request in the file says, and nothing more. Byte has offered a trimmed version too, if you want to check it.
