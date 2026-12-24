"""Send several moves, one after the other."""


def run_all(goals, server):
    """Run the goals in order. Returns "done", "goal 2 rejected" or "goal 2 aborted" (counted from 1).

    server.send(goal): an id, or None when it is rejected. server.status(id): "active", "succeeded"
    or "aborted". server.wait(): let a tenth of a second pass.
    """
    for i, goal in enumerate(goals, 1):
        goal_id = server.send(goal)
        if goal_id is None:
            return f"goal {i} rejected"
        while server.status(goal_id) == "active":
            server.wait()
        if server.status(goal_id) != "succeeded":
            return f"goal {i} {server.status(goal_id)}"
    return "done"
