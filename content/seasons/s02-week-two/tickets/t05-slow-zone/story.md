**From:** Rosa (Robotics Engineer)
**Ticket:** REVIEW-205: Review the slow-zone PR

Last ticket of the week. Grabby swings fast, and people reach past it all day. So when anything is closer than 500 mm, it should move at half speed. Byte has opened the PR.

This one is *mostly* good. I skimmed it and found nothing. Something about it still bothers me.

This PR changes existing files, so read what changed (the lines marked **+**), not only the new function. Then check each change against its docstring.

If it's all fine except one thing, flag that one thing. A reviewer who flags everything is as useless as one who flags nothing.
