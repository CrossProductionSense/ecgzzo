# 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
from __future__ import annotations

from datetime import datetime

import pandas as pd
import requests

from gex.adapters.market_data.ingest import ChainSnapshot


def _snapshot() -> ChainSnapshot:
    return ChainSnapshot(
        symbol="SPY",
        spot=500.0,
        feed_timestamp=datetime(2026, 9, 20, 10, 0),
        fetched_at=datetime(2026, 9, 20, 10, 0),
        options=pd.DataFrame({
            "contract": ["SPY260920C00500000", "SPY260920P00500000"],
            "expiry": [pd.Timestamp("2026-10-20").date()] * 2,
            "type": ["C", "P"],
            "strike": [500.0, 500.0],
            "bid": [3.0, 2.0],
            "ask": [3.2, 2.2],
            "iv": [0.2, 0.2],
            "open_interest": [100, 120],
            "volume": [50, 60],
            "delta_cboe": [0.5, -0.5],
            "gamma_cboe": [0.02, 0.02],
            "last_trade_price": [3.1, 2.1],
        }),
    )


def test_serverless_entrypoint_hydrates_public_symbol_and_caches(monkeypatch):
    import gex.presentation.vercel as vercel

    calls = []
    monkeypatch.setattr(vercel, "fetch_chain", lambda *args, **kwargs: calls.append(args) or _snapshot())
    monkeypatch.setattr(vercel, "_LAST_REFRESH", {})
    with vercel.STATE.lock:
        vercel.STATE.per_symbol.clear()
        vercel.STATE.last_error = None

    client = vercel.app.test_client()
    response = client.get("/api/v1/SPY/market/state?bucket=Tout")

    assert response.status_code == 200
    assert response.headers["Cache-Control"] == "public, s-maxage=55, stale-while-revalidate=120"
    assert len(calls) == 1
    assert client.get("/api/v1/SPY/market/state?bucket=Tout").status_code == 200
    assert len(calls) == 1


def test_serverless_entrypoint_rejects_broker_only_symbols():
    import gex.presentation.vercel as vercel

    response = vercel.app.test_client().get("/api/v1/ES/market/state")

    assert response.status_code == 404
    assert "unavailable" in response.get_json()["error"]


def test_symbols_expose_public_serverless_universe(monkeypatch):
    import gex.presentation.vercel as vercel

    monkeypatch.setenv("VERCEL", "1")
    response = vercel.app.test_client().get("/api/v1/symbols")

    assert response.get_json() == ["NDX", "QQQ", "SPX", "SPY"]


def test_serverless_overlay_does_not_import_dash_or_parquet(monkeypatch):
    import gex.presentation.vercel as vercel

    monkeypatch.setattr(vercel, "fetch_chain", lambda *args, **kwargs: _snapshot())
    monkeypatch.setattr(vercel, "_LAST_REFRESH", {})
    with vercel.STATE.lock:
        vercel.STATE.per_symbol.clear()

    response = vercel.app.test_client().get("/api/v1/SPY/market/overlay?bucket=Tout")

    assert response.status_code == 200
    assert response.get_json()["current_price"] == 500.0
    assert response.get_json()["price_series"] == []
    assert response.get_json()["flow_bubbles"] == []


def test_serverless_overlay_exposes_provider_session_range(monkeypatch):
    import gex.presentation.vercel as vercel

    snapshot = _snapshot()
    snapshot.price_snapshot = {
        "open": 498.0,
        "high": 503.0,
        "low": 497.0,
        "close": 500.0,
        "updated_at": "2026-09-21T14:00:00Z",
    }
    monkeypatch.setattr(vercel, "fetch_chain", lambda *args, **kwargs: snapshot)
    monkeypatch.setattr(vercel, "_LAST_REFRESH", {})
    with vercel.STATE.lock:
        vercel.STATE.per_symbol.clear()

    response = vercel.app.test_client().get("/api/v1/SPY/market/overlay?bucket=Tout")

    assert response.status_code == 200
    assert response.get_json()["price_series"] == [{
        "timestamp": "2026-09-21T14:00:00Z", "open": 498.0,
        "high": 503.0, "low": 497.0, "close": 500.0,
    }]


def test_serverless_level_history_returns_snapshot_fallback(monkeypatch):
    import gex.presentation.vercel as vercel
    import gex.presentation.api.api as market_api

    monkeypatch.setattr(vercel, "fetch_chain", lambda *args, **kwargs: _snapshot())
    monkeypatch.setattr(vercel, "_LAST_REFRESH", {})
    monkeypatch.setattr(market_api, "_market_level_history_payload", lambda *args, **kwargs: None)
    with vercel.STATE.lock:
        vercel.STATE.per_symbol.clear()

    response = vercel.app.test_client().get("/api/v1/SPY/market/levels/history?bucket=Tout")

    assert response.status_code == 200
    assert response.get_json()["series"] == []
    assert response.get_json()["source"] == "current options snapshot"


def test_live_tastytrade_session_is_transient_and_returns_active_contracts(monkeypatch):
    import gex.presentation.vercel as vercel

    class Auth:
        def refresh(self, refresh_token, client_secret):
            assert refresh_token == "refresh-token"
            assert client_secret == "client-secret"
            return type("Token", (), {"access_token": "access-token"})()

    def response(body):
        result = requests.Response()
        result.status_code = 200
        result._content = __import__("json").dumps(body).encode()
        return result

    def fake_get(url, **kwargs):
        if url == vercel._QUOTE_TOKEN_URL:
            return response({"data": {"token": "quote-token", "dxlink-url": "wss://example.test/dxlink"}})
        product = kwargs["params"]["product-code"]
        return response({"data": {"items": [{
            "active-month": True,
            "streamer-symbol": f"/{product}Z26:XCME",
            "description": f"{product} active",
        }]}})

    monkeypatch.setattr(vercel, "TastytradeAuthClient", lambda: Auth())
    monkeypatch.setattr(vercel.requests, "get", fake_get)
    response = vercel.app.test_client().post("/api/v1/live/tastytrade/session", json={
        "client_id": "client-id",
        "client_secret": "client-secret",
        "refresh_token": "refresh-token",
        "products": ["ES", "MGC"],
    })

    assert response.status_code == 200
    assert response.headers["Cache-Control"] == "no-store, max-age=0"
    assert "Access-Control-Allow-Origin" not in response.headers
    payload = response.get_json()
    assert payload["quote_token"] == "quote-token"
    assert [item["product"] for item in payload["instruments"]] == ["ES", "MGC"]
    assert "client_secret" not in payload
    assert "refresh_token" not in payload


def test_live_tastytrade_session_rejects_unknown_product():
    import gex.presentation.vercel as vercel

    response = vercel.app.test_client().post("/api/v1/live/tastytrade/session", json={
        "client_id": "client-id",
        "client_secret": "client-secret",
        "refresh_token": "refresh-token",
        "products": ["SPY"],
    })

    assert response.status_code == 400
    assert response.headers["Cache-Control"] == "no-store, max-age=0"
    assert "Unsupported" in response.get_json()["error"]
