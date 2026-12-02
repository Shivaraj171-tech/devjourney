**From:** Rosa (Robotics Engineer)
**Ticket:** FEAT-204: A "Trusted" badge for the cups that may pick up glass

Next month Grabby starts packing glassware, and only our most reliable suction cups may touch it. I want a **Trusted** badge next to those cups on the screen. Byte wrote a first draft of `is_trusted` in `grabby/badges.py` in about two seconds.

I tried it. A cup with one test pick, scored 5, came out "trusted". One lucky pick is not a track record.

The rule we agreed is in the docstring: at least 5 scores **and** an average of 4.5 or more. And after Wednesday's incident, brand-new cups with no scores must not crash it.

Please finish the function. If a "trusted" cup drops a crate of wine glasses, that's my name on the incident report.
