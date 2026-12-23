# 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
"""Exchange-session classification used by local and serverless read models.

The terminal covers both cash-option underlyings and CME futures.  Treating
them as one 09:30--16:15 ET session incorrectly closes ES/NQ/GC/BTC whenever
Globex is trading, including the Asia session.
"""
from __future__ import annotations

from datetime import datetime, time

from gex.domain.gex.metrics import ET
from gex.domain.market.intelligence import SessionType


CASH_OPEN = time(9, 30)
CASH_CLOSE = time(16, 15)
GLOBEX_OPEN = time(18, 0)
GLOBEX_CLOSE = time(17, 0)

# These are CME futures products represented by the public and local terminal.
# Product-specific holiday schedules still take precedence at the data source.
FUTURES_PRODUCTS = frozenset({"ES", "NQ", "GC", "MGC", "BTC"})


def _now(now_et: datetime | None = None) -> datetime:
    return now_et.astimezone(ET) if now_et and now_et.tzinfo else (now_et or datetime.now(ET))


def cash_market_is_open(now_et: datetime | None = None) -> bool:
    """US regular cash session used for CBOE index and ETF option chains."""
    current = _now(now_et)
    return current.weekday() < 5 and CASH_OPEN <= current.time() <= CASH_CLOSE


def futures_market_is_open(now_et: datetime | None = None) -> bool:
    """Normal CME Globex schedule in Eastern time.

    Sunday opens at 18:00 ET. Monday through Thursday trade except for the
    17:00--18:00 ET maintenance break; Friday closes at 17:00 ET; Saturday is
    closed. Holiday exceptions are handled by the provider response rather
    than guessed here.
    """
    current = _now(now_et)
    weekday, current_time = current.weekday(), current.time()
    if weekday == 5:  # Saturday
        return False
    if weekday == 6:  # Sunday
        return current_time >= GLOBEX_OPEN
    if weekday == 4:  # Friday
        return current_time < GLOBEX_CLOSE
    return current_time < GLOBEX_CLOSE or current_time >= GLOBEX_OPEN


def session_for_symbol(symbol: str, now_et: datetime | None = None) -> SessionType:
    """Return the tradable session appropriate for a terminal symbol."""
    normalized = symbol.upper().strip()
    current = _now(now_et)
    if normalized in FUTURES_PRODUCTS:
        if not futures_market_is_open(current):
            return SessionType.CLOSED
        if current.weekday() < 5 and CASH_OPEN <= current.time() <= CASH_CLOSE:
            return SessionType.REGULAR
        return SessionType.OVERNIGHT
    return SessionType.REGULAR if cash_market_is_open(current) else SessionType.CLOSED


def market_is_open_for_symbol(symbol: str, now_et: datetime | None = None) -> bool:
    return session_for_symbol(symbol, now_et) is not SessionType.CLOSED


def any_supported_market_is_open(now_et: datetime | None = None) -> bool:
    """Whether either the cash or represented CME futures session is active."""
    return cash_market_is_open(now_et) or futures_market_is_open(now_et)
