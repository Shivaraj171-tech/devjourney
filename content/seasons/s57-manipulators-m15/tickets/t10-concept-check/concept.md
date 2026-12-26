**Module 15 on one page: a joint to spare**

**Moving the hand**

```text
least motion    speeds = Jᵀ (J Jᵀ)⁻¹ v
with costs      speeds = C⁻¹ Jᵀ (J C⁻¹ Jᵀ)⁻¹ v, dear joints turn less
on the path     v = planned speed + pull · (planned place - hand)
```

**Moving everything else**

```text
self-motion     J s = 0, for 2 by 3 the cross product of the rows
wish            speeds = least(J, v) + wish - least(J, J · wish)
second task     share = (wanted - already) / gain, along the self-motion
```

**Wishes worth having**

```text
stops           towards the middle of each range, not towards zero
a post          push the nearest point, with the Jacobian of that point
home            towards a known pose, so that every lap looks the same
```

**What broke, ticket by ticket**

A joint that was never used. A sign in a cross product. A wish that pushed the hand. Speeds that forgot the place. Zero taken for the middle. The hand's Jacobian for the elbow's problem. Costs upside down. A second task that forgot the first. Elbows that never came home.

**The step to seven joints**

Real arms with a joint to spare have seven joints for the six numbers of a pose. The formulas are the same. J is then 6 by 7, and libraries find the self-motion with a singular value decomposition. What you see is the elbow swinging around the line from shoulder to wrist, as yours does when your hand lies still on the table.

**Two spare joints or none**

Two spare joints fulfil two exact wishes. With none, such as the UR7e at a full pose, you can only choose between separate poses, as in Module 4. But if the job doesn't care how the tool is turned about its own axis, a six-joint arm has one to spare as well.

**On your own computer**

Labs 41 and 42 have a seven-joint arm in a physics simulator.
