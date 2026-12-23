"""Server-side Tastytrade snapshots for a public, read-only terminal.

This module deliberately uses the REST API instead of handing a dxLink quote
token to a browser. Tokens identify the account that owns the entitlement and
must remain on the server. Results are normalized into the same native chain
shape used by the existing GEX engine.
"""
from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
import os
from threading import Lock
from time import monotonic

import pandas as pd
import requests

from gex.adapters.market_data import futopt
from gex.adapters.market_data.ingest import ChainSnapshot
from gex.application.tastytrade.auth import TastytradeAuthClient
from gex.domain.gex import metrics

API_BASE = "https://api.tastyworks.com"
FUTURES_URL = f"{API_BASE}/instruments/futures"
CHAINS_URL = f"{API_BASE}/futures-option-chains/{{product}}"
MARKET_DATA_URL = f"{API_BASE}/market-data/by-type"
# MGC remains available in the local native collector. Tastytrade's public
# futures-option-chain endpoint currently returns no MGC chain, so advertising
# it from the serverless terminal would create a dead view.
PUBLIC_PRODUCTS = frozenset({"ES", "NQ", "GC", "BTC"})
ACCESS_TTL_S = 12 * 60
MAX_CONTRACTS = 800
QUOTE_BATCH_SIZE = 100

_access_cache: tuple[float, str] | None = None
_access_lock = Lock()


class PublicFutureUnavailable(RuntimeError):
    """The account or API cannot supply a complete future-options snapshot."""


def credentials_configured() -> bool:
    return bool(os.getenv("TASTYTRADE_REFRESH_TOKEN") and os.getenv("TASTYTRADE_CLIENT_SECRET"))


def supports_product(product: str) -> bool:
    return product.upper() in PUBLIC_PRODUCTS and credentials_configured()


def _access_token() -> str:
    global _access_cache
    with _access_lock:
        if _access_cache and _access_cache[0] > monotonic():
            return _access_cache[1]
        token = TastytradeAuthClient().refresh(
            os.environ["TASTYTRADE_REFRESH_TOKEN"],
            os.environ["TASTYTRADE_CLIENT_SECRET"],
        ).access_token
        _access_cache = (monotonic() + ACCESS_TTL_S, token)
        return token


def _headers(access_token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {access_token}", "User-Agent": "gamma-market-intelligence/1.0"}


def _active_future(product: str, headers: dict[str, str]) -> dict:
    response = requests.get(FUTURES_URL, params={"product-code": product}, headers=headers, timeout=20)
    response.raise_for_status()
    item = next((row for row in response.json().get("data", {}).get("items", []) if row.get("active-month") and row.get("symbol")), None)
    if not item:
        raise PublicFutureUnavailable(f"No active {product} future is available")
    return item


def _quote_number(quote: dict, *fields: str) -> float | None:
    for field in fields:
        try:
            value = float(quote.get(field))
        except (TypeError, ValueError):
            continue
        if value > 0:
            return value
    return None


def _future_quote(symbol: str, headers: dict[str, str]) -> tuple[float, dict[str, object]]:
    response = requests.get(MARKET_DATA_URL, params={"future[]": symbol}, headers=headers, timeout=20)
    response.raise_for_status()
    item = next(iter(response.json().get("data", {}).get("items", [])), None)
    if not item:
        raise PublicFutureUnavailable("No valid price was returned for the active future")
    spot = _quote_number(item, "mark", "mid", "last", "last-mkt", "close")
    if spot is None:
        raise PublicFutureUnavailable("No valid price was returned for the active future")
    # Tastytrade returns session summary fields in kebab case. Preserve only
    # source values; the renderer never derives or fabricates a candle.
    session_range = {
        "open": _quote_number(item, "day-open-price", "day_open_price", "open"),
        "high": _quote_number(item, "day-high-price", "day_high_price", "high"),
        "low": _quote_number(item, "day-low-price", "day_low_price", "low"),
        "close": spot,
        "previous_close": _quote_number(item, "prev-close", "prev_close", "close"),
        "updated_at": item.get("updated-at") or item.get("updated_at"),
    }
    return spot, session_range


def _candidate_chain(product: str, spot: float, headers: dict[str, str]) -> pd.DataFrame:
    response = requests.get(CHAINS_URL.format(product=product), headers=headers, timeout=30)
    if response.status_code == 404:
        raise PublicFutureUnavailable(f"Tastytrade does not expose an options chain for {product}")
    response.raise_for_status()
    rows = response.json().get("data", {}).get("items", [])
    frame = pd.DataFrame([{
        "streamer_symbol": item.get("symbol"),
        "expiry": item.get("expiration-date"),
        "type": item.get("option-type"),
        "strike": item.get("strike-price"),
    } for item in rows if item.get("symbol") and item.get("expiration-date") and item.get("option-type")])
    if frame.empty:
        raise PublicFutureUnavailable(f"No option contracts were returned for {product}")
    frame["expiry"] = pd.to_datetime(frame["expiry"], errors="coerce").dt.date
    frame["strike"] = pd.to_numeric(frame["strike"], errors="coerce")
    window, max_days = futopt.PRODUCT_PARAMS[product]
    filtered = futopt.filter_chain(frame.dropna(subset=["expiry", "strike"]), spot, window, max_days)
    if filtered.empty:
        raise PublicFutureUnavailable(f"No near-term {product} option contracts are available")
    return filtered.iloc[:MAX_CONTRACTS].reset_index(drop=True)


def _quote_batch(symbols: list[str], headers: dict[str, str]) -> list[dict]:
    response = requests.get(MARKET_DATA_URL, params={"future-option[]": ",".join(symbols)}, headers=headers, timeout=25)
    response.raise_for_status()
    return response.json().get("data", {}).get("items", [])


def _option_quotes(chain: pd.DataFrame, headers: dict[str, str]) -> dict[str, dict]:
    symbols = chain["streamer_symbol"].tolist()
    batches = [symbols[index:index + QUOTE_BATCH_SIZE] for index in range(0, len(symbols), QUOTE_BATCH_SIZE)]
    with ThreadPoolExecutor(max_workers=min(6, len(batches))) as executor:
        rows = [item for batch in executor.map(lambda batch: _quote_batch(batch, headers), batches) for item in batch]
    return {
        row["symbol"]: {
            "iv": float(row.get("volatility") or 0.0),
            "oi": float(row.get("open-interest") or 0.0),
            "volume": float(row.get("volume") or 0.0),
            "bidPrice": float(row.get("bid") or row.get("mark") or 0.0),
            "askPrice": float(row.get("ask") or row.get("mark") or 0.0),
        }
        for row in rows if row.get("symbol")
    }


def fetch_native_snapshot(product: str) -> tuple[ChainSnapshot, pd.DataFrame, metrics.SummaryMetrics]:
    """Fetch a bounded, backend-owned native options snapshot for one future."""
    product = product.upper()
    if not supports_product(product):
        raise PublicFutureUnavailable(f"{product} is not available from the public futures feed")
    access_token = _access_token()
    headers = _headers(access_token)
    active = _active_future(product, headers)
    spot, price_snapshot = _future_quote(active["symbol"], headers)
    chain = _candidate_chain(product, spot, headers)
    quotes = _option_quotes(chain, headers)
    if not quotes:
        raise PublicFutureUnavailable(f"No option quotes were returned for {product}")
    multiplier = float(active.get("notional-multiplier") or 0.0)
    if multiplier <= 0:
        raise PublicFutureUnavailable(f"No contract multiplier was returned for {product}")
    now_et = datetime.now(metrics.ET)
    enriched = futopt.enrich_native(chain, quotes, spot, multiplier, now_et=now_et)
    if enriched.empty or not float(enriched["open_interest"].sum()):
        raise PublicFutureUnavailable(f"No open interest was returned for {product}")
    snapshot = ChainSnapshot(
        product,
        spot,
        now_et.replace(tzinfo=None),
        datetime.utcnow(),
        enriched,
        price_snapshot=price_snapshot,
    )
    ratios = metrics.put_call_ratios(enriched)
    summary = metrics.SummaryMetrics(
        timestamp=snapshot.feed_timestamp,
        symbol=product,
        spot=spot,
        net_gex=float(enriched["gex"].sum()),
        zero_gamma=metrics.zero_gamma(enriched, spot),
        pc_oi=ratios["pc_oi"],
        pc_volume=ratios["pc_volume"],
        net_gex_0dte=float(enriched.loc[metrics.bucket_mask(enriched, "0DTE", now_et.date()), "gex"].sum()),
        net_dex=float(enriched["dex"].sum()),
        basis=None,
        source="tastytrade-server",
    )
    return snapshot, enriched, summary
