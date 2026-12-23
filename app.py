# free signals: https://194-242-56-10.sslip.io/m/gh
"""Vercel discovers this Flask application as the public serverless entrypoint."""

import os

os.environ["GEX_SERVERLESS"] = "1"

from gex.presentation.vercel import app
