Put the alarm next to the camera. The camera says the shoulder was ahead, at 0.30 s, by 4°. The alarm says behind, at 0.35 s, by 1°. Two things are wrong: the direction and the moment. Look at the "tracking_errors()" chart in the Lab viewer: is the spike above the zero line or below it? Then check which tick the spike sits on.
---
`tracking_errors` walks the plan and the encoder side by side with `zip`, but the subtraction is the wrong way round for what its docstring promises. `worst_tick` counts ticks with `enumerate`, and the count starts at the wrong number: tick 0 is the first reading. Once the tick is off by one, `alarm` also reads the wrong error out of the list.
---
In `tracking_errors`, swap the two names in the subtraction so a joint that is ahead gives a positive error. In `worst_tick`, let `enumerate` count from its default start instead of the one passed in.
