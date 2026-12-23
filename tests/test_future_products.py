# 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
from gex.adapters.market_data.futopt import PRODUCT_PARAMS
from gex.infrastructure.config import UNDERLYINGS, targets


def test_micro_gold_is_a_native_future_target():
    micro_gold = UNDERLYINGS["MGC"]

    assert micro_gold.source == "futopt"
    assert micro_gold.label == "MGC (Micro Gold futures)"
    assert micro_gold in targets()
    assert PRODUCT_PARAMS["MGC"] == (0.08, 30)


def test_bitcoin_target_is_labeled_as_a_future():
    assert UNDERLYINGS["BTC"].label == "BTC (Bitcoin futures)"
