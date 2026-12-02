**From:** Rosa (Robotics Engineer)
**Ticket:** BOT-101: The status screen shows code instead of the battery

Welcome to Orbit Orders. Your first week is on the packing bench with me and Grabby, the robot arm that packs every delivery before a rider takes it.

Grabby has a small screen on its base. When it boots, the screen should say **Grabby ready, battery 87%**, with the real battery level. Instead it says, letter for letter, `{ROBOT_NAME} ready, battery {battery}%`. The night shift could not tell whether the battery was full or flat, so they left the arm off.

The line came from Byte, the office robot that does our autocomplete. Someone accepted its suggestion without trying it. The code is `status_line` in `grabby/status.py`. Can you make the screen show the real name and number?
