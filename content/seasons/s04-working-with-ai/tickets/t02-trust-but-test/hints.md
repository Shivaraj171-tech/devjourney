Copy the shape of `test_light_trip_gets_no_slowdown` for each line of the spec: pick a trip weight, and write the slowdown the SPEC says it should get.
---
The spec has two edges, 4500 g and 6000 g, and that's where wrong versions hide. Test right on each edge (4500 and 6000) and just past it (4501 and 6001), so a `>=` where a `>` belongs gets caught.
---
Add four tests: 4500 g expects 0, 4501 g expects 3, 6000 g expects 3 and 6001 g expects 5, each in its own `def test_...():` with a helpful assert message. Don't change `grabby/slowdown.py`.
