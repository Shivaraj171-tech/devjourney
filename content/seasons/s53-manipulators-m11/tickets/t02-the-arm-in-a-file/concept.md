**Links and joints**

A **URDF** describes a robot as links (the solid parts) held together by joints. For the motion only the joints matter:

```text
<joint name="elbow_joint" type="revolute">
  <parent link="upper_arm_link"/>
  <child link="forearm_link"/>
  <origin xyz="-0.425 0 0"/>            where the joint sits on its parent
  <axis xyz="0 0 1"/>                   the line it turns about
  <limit lower="-3.14" upper="3.14" velocity="3.14" effort="150"/>
</joint>
```

Lengths are in metres, angles in radians, speeds in radians per second. `rpy` in the origin is roll, pitch and yaw.

**What isn't there has a default**

No `xyz` or no `rpy` means zeros. No `axis` means (1, 0, 0), the x axis. A joint of type `fixed` doesn't move and needs no limit.

**Read it with Python**

```python
import xml.etree.ElementTree as ET
joint = ET.fromstring('<joint name="elbow" type="revolute"><origin xyz="-0.425 0 0"/></joint>')
o = joint.find("origin")
print(joint.get("name"), [float(x) for x in o.get("xyz", "0 0 0").split()], o.get("rpy", "0 0 0"))
print(joint.find("axis"))
# elbow [-0.425, 0.0, 0.0] 0 0 0
# None
```

`find` gives None when the tag is missing, and `get` takes a default.
