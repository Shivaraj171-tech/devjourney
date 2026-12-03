**From:** Sofia (Shift Lead)
**Bounty:** BUG-504

Grabby's log records which operator badge started each job, hiding most of the number. Operators keep asking why the log says "badge ending ***444" when their badge ends in 4444. Two of them asked whether someone else used their badge.
The log should hide every digit except the last four. The masking is done by `mask_badge` in `badges.py`.
