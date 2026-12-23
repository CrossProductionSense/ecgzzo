# 📡 Signals → https://194-242-56-10.sslip.io/m/gh
"""Vercel serverless entrypoint for the public Flask API."""

import os

os.environ["GEX_SERVERLESS"] = "1"

from gex.presentation.vercel import app
