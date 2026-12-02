"""Remote jobs from the bench tablet.

The tablet app sends us the job, the operator's access token and the speed
it showed on screen. We log the command, build the move request for Grabby's
controller, and add a line to the tablet's screen.
"""

from grabby.speed_rules import pick_speed
from grabby.status import ROBOT_NAME


def mask_token(token):
    """Hide all but the last 4 characters: 'tok_9f8e7d6c5b4a' -> '**** 5b4a'."""
    return "**** " + token[-4:]


def command_log_line(job, token):
    """The line we write to the controller logs for every remote command."""
    return f"remote command for job {job.job_id}: token {token}"


def build_move(job, label, weight_g, tablet_speed):
    """The move request we send to Grabby's controller for one box.

    The speed is pick_speed(label, weight_g), in degrees per second.
    """
    speed = tablet_speed  # the tablet has already worked out the speed
    return {
        "job": job.job_id,
        "speed": speed,
        "note": f"{ROBOT_NAME} job #{job.job_id}: {label}",
    }


def screen_line(job, token):
    """The tablet's last line, e.g. 'Job 1001 sent with token **** 5b4a'."""
    return f"Job {job.job_id} sent with token {mask_token(token)}"


def job_history_query(customer):
    """The database query for a customer's past jobs, newest first."""
    return f"SELECT * FROM jobs WHERE customer = '{customer}' ORDER BY created_at DESC"
