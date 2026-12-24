#!/bin/sh
# Opens DevJourney in your browser.
cd "$(dirname "$0")" || exit 1
export PYTHONUTF8=1
export PYTHONDONTWRITEBYTECODE=1
exec python/bin/python3.13 app/serve.py
