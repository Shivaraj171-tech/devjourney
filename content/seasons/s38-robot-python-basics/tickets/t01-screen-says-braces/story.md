**From:** Rosa (Robotics Engineer)
**Ticket:** RPB-101: The status screen shows code instead of the battery

Morning. Grabby is the packing arm on the robotics bench, and it has a small screen on its base. When it boots, the screen should say **Grabby ready, battery 87%**, with the real battery level.

Instead it says, letter for letter, `{ROBOT_NAME} ready, battery {battery}%`. The night shift could not tell whether the battery was full or flat, so they left the arm off.

The line comes from `status_line` in `grabby/status.py`. Can you make the screen show the real name and number?
