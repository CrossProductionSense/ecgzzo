# free signals: https://194-242-56-10.sslip.io/m/gh
"""Public, serverless entrypoint for the Vercel deployment.

Vercel Functions do not keep a scheduler, websocket session, or writable
snapshot store alive. This adapter therefore refreshes a permitted CBOE chain
on demand and fills the existing read-model state for the duration of a warm
function instance. It deliberately never reads broker credentials.
"""
from __future__ import annotations

import os
import logging
from time import monotonic

import requests
from flask import Flask, jsonify, request

os.environ["GEX_SERVERLESS"] = "1"

from gex.adapters.market_data.ingest import fetch_chain
from gex.adapters.market_data.tasty_public import (
    PublicFutureUnavailable,
    fetch_native_snapshot,
    supports_product as public_future_supported,
)
from gex.application.tastytrade.auth import TastytradeAuthClient, TastytradeAuthError
from gex.domain.gex import metrics
from gex.infrastructure.config import UNDERLYINGS
from gex.presentation.api.api import STATE, register_api

_CACHE_TTL_S = 55.0
_LAST_REFRESH: dict[str, float] = {}
_QUOTE_TOKEN_URL = "https://api.tastyworks.com/api-quote-tokens"
_FUTURES_URL = "https://api.tastyworks.com/instruments/futures"
_LIVE_PRODUCTS = ("ES", "NQ", "MGC", "BTC")
log = logging.getLogger(__name__)


def _session_value(payload: dict, key: str, *, max_length: int, required: bool = True) -> str | None:
    """Read a credential without logging, retaining, or reflecting it back."""
    value = payload.get(key)
    if value is None and not required:
        return None
    if not isinstance(value, str) or not value.strip() or len(value) > max_length:
        raise ValueError(f"Invalid {key.replace('_', ' ')}")
    return value.strip()


def _live_stream_instruments(access_token: str, products: tuple[str, ...]) -> list[dict[str, str]]:
    headers = {"Authorization": f"Bearer {access_token}", "User-Agent": "gex-dashboard/1.0"}
    instruments: list[dict[str, str]] = []
    for product in products:
        response = requests.get(_FUTURES_URL, params={"product-code": product}, headers=headers, timeout=20)
        response.raise_for_status()
        items = response.json().get("data", {}).get("items", [])
        active = next((item for item in items if item.get("active-month") and item.get("streamer-symbol")), None)
        if active:
            instruments.append({
                "product": product,
                "streamer_symbol": active["streamer-symbol"],
                "description": active.get("description") or product,
            })
    return instruments


def _public_symbol(symbol: str) -> bool:
    underlying = UNDERLYINGS.get(symbol.upper())
    if not underlying or not underlying.enabled or underlying.role != "target":
        return False
    return underlying.source == "cboe" or public_future_supported(symbol)


def refresh_public_symbol(symbol: str) -> None:
    """Populate STATE from delayed CBOE data without persistent side effects."""
    symbol = symbol.upper()
    if not _public_symbol(symbol):
        raise ValueError(f"{symbol} is unavailable in the public serverless terminal")
    now = monotonic()
    with STATE.lock:
        current = STATE.get(symbol)
        if now - _LAST_REFRESH.get(symbol, 0.0) < _CACHE_TTL_S and current.summary is not None:
            return

    underlying = UNDERLYINGS[symbol]
    if underlying.source == "cboe":
        snapshot = fetch_chain(symbol, underlying.cboe_symbol, timeout=20)
        enriched = metrics.enrich(snapshot)
        summary = metrics.summarize(snapshot, enriched, with_basis=underlying.future is not None)
    else:
        snapshot, enriched, summary = fetch_native_snapshot(symbol)
    with STATE.lock:
        state = STATE.get(symbol)
        state.snapshot = snapshot
        state.enriched = enriched
        state.summary = summary
        state.last_feed_ts = snapshot.feed_timestamp
        STATE.last_error = None
    _LAST_REFRESH[symbol] = now


app = Flask(__name__)
register_api(app)


@app.before_request
def _hydrate_request_state():
    """Load the requested public symbol before an existing API route reads it."""
    if not request.path.startswith("/api/v1/"):
        return None
    if request.path.startswith("/api/v1/live/"):
        return None
    symbol = (request.view_args or {}).get("symbol")
    if not symbol:
        # Vercel rewrites dispatch the Flask view after this hook, so its route
        # arguments are not populated yet. The public API path is fixed here.
        path_parts = request.path.split("/")
        symbol = path_parts[3] if len(path_parts) > 4 else None
    if not symbol:
        return None
    try:
        refresh_public_symbol(symbol)
    except (ValueError, PublicFutureUnavailable) as exc:
        return jsonify({"error": str(exc)}), 404
    except Exception as exc:  # one provider outage must remain a useful API response
        log.exception("Public market-data hydration failed for %s", symbol.upper())
        with STATE.lock:
            STATE.last_error = f"{symbol.upper()}: {exc}"
        return jsonify({"error": "Public market data is temporarily unavailable"}), 503
    return None


@app.after_request
def _serverless_cache_headers(response):
    if request.path.startswith("/api/v1/live/"):
        response.headers["Cache-Control"] = "no-store, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Referrer-Policy"] = "no-referrer"
        return response
    if request.method == "GET" and request.path.startswith("/api/v1/"):
        response.headers["Cache-Control"] = "public, s-maxage=55, stale-while-revalidate=120"
    return response


@app.post("/api/v1/live/tastytrade/session")
def create_tastytrade_live_session():
    """Mint a browser-only dxLink session from visitor-owned OAuth material."""
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "A JSON connection payload is required"}), 400
    try:
        # The documented refresh grant uses refresh token + client secret.
        # Client ID still identifies the visitor-owned OAuth app in the UI.
        _session_value(payload, "client_id", max_length=256)
        client_secret = _session_value(payload, "client_secret", max_length=2048)
        refresh_token = _session_value(payload, "refresh_token", max_length=8192)
        requested = payload.get("products", list(_LIVE_PRODUCTS))
        if not isinstance(requested, list) or not requested or len(requested) > len(_LIVE_PRODUCTS):
            raise ValueError("Invalid products")
        products = tuple(dict.fromkeys(str(item).upper() for item in requested))
        if any(product not in _LIVE_PRODUCTS for product in products):
            raise ValueError("Unsupported live product")

        access_token = TastytradeAuthClient().refresh(refresh_token, client_secret).access_token
        quote_response = requests.get(
            _QUOTE_TOKEN_URL,
            headers={"Authorization": f"Bearer {access_token}", "User-Agent": "gex-dashboard/1.0"},
            timeout=20,
        )
        quote_response.raise_for_status()
        quote = quote_response.json().get("data", {})
        token, dxlink_url = quote.get("token"), quote.get("dxlink-url")
        if not isinstance(token, str) or not isinstance(dxlink_url, str):
            raise RuntimeError("Tastytrade did not return a usable quote session")
        instruments = _live_stream_instruments(access_token, products)
        if not instruments:
            raise RuntimeError("No active futures contracts were available")
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except TastytradeAuthError:
        return jsonify({"error": "Tastytrade rejected the connection credentials"}), 401
    except requests.RequestException:
        return jsonify({"error": "Tastytrade is temporarily unavailable"}), 502
    except RuntimeError as exc:
        return jsonify({"error": str(exc)}), 502

    response = jsonify({
        "provider": "tastytrade",
        "mode": "browser-dxlink",
        "quote_token": token,
        "dxlink_url": dxlink_url,
        "instruments": instruments,
    })
    response.headers["Cache-Control"] = "no-store, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


@app.route("/healthz")
def healthz():
    return jsonify({
        "status": "ok",
        "service": "gex-vercel-serverless",
        "source": "cboe-delayed+tastytrade-server" if public_future_supported("ES") else "cboe-delayed",
        "realtime": public_future_supported("ES"),
    })
