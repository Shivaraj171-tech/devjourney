**From:** Rosa (Robotics Engineer)
**Ticket:** REVIEW-106: Byte's end-of-shift report

Rosa. I asked Byte for an end-of-shift report. Which joint did the most work, which ticks to look at first, and one line of travel per joint. It opened a PR with `armlog/report.py`.
Nothing runs on the packing floor until a person has read it. Read it with yesterday's logs in your head. Shoulder: 0° to 40° and back, 312 times. Elbow: 0° to 90° once, then it stayed at 90°.
Flag every line that would give me a wrong report or no report. Only those. A line that is fine costs Byte time and you XP.
