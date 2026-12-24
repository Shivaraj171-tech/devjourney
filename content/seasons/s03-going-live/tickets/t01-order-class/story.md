**From:** Rosa (Robotics Engineer)
**Ticket:** FEAT-301: A `Job` class for going live

Month one. In four weeks the whole row of Grabbys goes live, and each arm swaps grippers between jobs: suction for flat boxes, a magnet for steel parts.
Right now a packing job is a loose list of box weights, every screen redoes its own maths, and nothing says which gripper a list belongs to.
So I've started a proper `Job` class in `grabby/job.py`. It keeps a job's data (id, gripper, boxes, status) together with the things you can do to a job.
`__init__`, `add_box` and `box_count` are done. Use `box_count` as your worked example. Please finish `total_weight` and `label`, so Grabby's screen can show lines like `Job 1001 with Suction: 1700 g`.
Every method receives `self`, the job it was called on. That's where the data is.
