**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-901: Cell 3 stops for nothing

Cell 3 has two steel posts, and the arm has to work between them. Before every pose, `hits()` in `plan/touch.py` asks if a link would touch a post.
Yesterday the arm refused to point at a post that stands 20 cm beyond its hand. It can't get there if it tries.
Never the other way round so far, no real crash. But an arm that stops for nothing gets its safety check switched off by somebody, and then we have a real one.
