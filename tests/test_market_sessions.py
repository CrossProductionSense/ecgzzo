# 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
from __future__ import annotations

from datetime import datetime

from gex.domain.gex.metrics import ET
from gex.domain.market.intelligence import SessionType
from gex.infrastructure.market_sessions import (
    futures_market_is_open,
    session_for_symbol,
)


def _et(year: int, month: int, day: int, hour: int, minute: int = 0) -> datetime:
    return datetime(year, month, day, hour, minute, tzinfo=ET)


def test_globex_is_open_during_asia_and_closed_for_daily_maintenance():
    sunday_open = _et(2026, 9, 20, 18)
    asia = _et(2026, 9, 21, 2)
    maintenance = _et(2026, 9, 21, 17, 30)
    saturday = _et(2026, 9, 19, 12)

    assert futures_market_is_open(sunday_open)
    assert futures_market_is_open(asia)
    assert not futures_market_is_open(maintenance)
    assert not futures_market_is_open(saturday)


def test_futures_and_cash_use_their_own_session_calendars():
    asia = _et(2026, 9, 21, 2)
    regular = _et(2026, 9, 21, 10)

    assert session_for_symbol("ES", asia) is SessionType.OVERNIGHT
    assert session_for_symbol("NQ", regular) is SessionType.REGULAR
    assert session_for_symbol("SPY", asia) is SessionType.CLOSED
