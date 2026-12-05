**Search and sampling planners**

A* expands the open node with the lowest f = g + h. If h never overestimates the cost to go (admissible), the path it returns is optimal.

RRT grows a tree from the start towards random samples, a fixed step at a time. RRT* also picks the best parent and rewires neighbours, so its cost tends to the optimum. PRM builds a reusable road map of random free configurations. All of them plan for one point q in configuration space.
