#!/bin/sh
# The menu of the robot labs.
cd "$(dirname "$0")" || exit 1
export PYTHONUTF8=1
exec python/bin/python3.13 -m labs.manipulators "$@"
