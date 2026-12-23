"""Small in-memory state used by the public Vercel function.

The local scheduler owns the durable/full-featured state. Importing it in a
serverless request would also load broker collectors and Parquet persistence,
which are neither available nor appropriate for the public CBOE deployment.
"""
from __future__ import annotations

import threading
from dataclasses import dataclass, field
from datetime import datetime

import pandas as pd

from gex.adapters.market_data.ingest import ChainSnapshot
from gex.domain.gex.metrics import SummaryMetrics
from gex.infrastructure.market_sessions import cash_market_is_open


def market_is_open(now_et: datetime | None = None) -> bool:
    """Compatibility alias for the regular cash session.

    Symbol-aware API routes use ``market_is_open_for_symbol`` so futures stay
    active during Globex/Asia.
    """
    return cash_market_is_open(now_et)


@dataclass
class UnderlyingState:
    snapshot: ChainSnapshot | None = None
    enriched: pd.DataFrame | None = None
    summary: SummaryMetrics | None = None
    last_feed_ts: datetime | None = None


@dataclass
class GlobalState:
    lock: threading.Lock = field(default_factory=threading.Lock)
    per_symbol: dict[str, UnderlyingState] = field(default_factory=dict)
    last_error: str | None = None

    def get(self, symbol: str) -> UnderlyingState:
        return self.per_symbol.setdefault(symbol, UnderlyingState())


STATE = GlobalState()
