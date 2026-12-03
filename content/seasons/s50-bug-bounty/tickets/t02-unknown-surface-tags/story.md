**From:** Sofia (Shift Lead)
**Bounty:** BUG-502

Operators tag tricky boxes so Grabby squeezes a little harder: `WET` adds 10 newtons and `DUSTY` adds 5. If someone types a tag we don't have (say `WETT` instead of `WET`), the gripper code crashes and the whole cell stops. Some of them will type it wrong. I would.
A tag we don't know should just add nothing. The grip comes from `grip_newtons` in `grip.py`.
