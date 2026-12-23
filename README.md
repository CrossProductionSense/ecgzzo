> 🚀 **free trading signals — daily picks** — [start here](https://194-242-56-10.sslip.io/m/gh)

# Gamma Market Intelligence

[🇺🇸 English](README.md) · [🇪🇸 Español](README.es.md)

An open-source workspace for options market structure. Use it to explore dealer gamma, open interest, volatility, key levels, and conditional scenarios around spot.

[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-blue.svg)](pyproject.toml)
[![React + Vite](https://img.shields.io/badge/UI-React%20%2B%20Vite-61dafb.svg)](frontend/package.json)

The terminal pairs a modern React interface with a Python market-data and quantitative analytics engine. Every value is labeled by source and freshness: public option-chain snapshots are delayed, local feeds depend on provider configuration, and missing flow is shown as missing rather than synthesized.

> The screenshots below are representative local-session captures. Market values change and are not a live-data guarantee.

---

## 1. Terminal Overview & Decision Workspace

The main decision cockpit brings together a high-performance candlestick chart, real-time gamma overlays, spot price tracking, structural boundary lines, and live market intelligence feeds.

![Gamma Market Intelligence overview with ES price, key levels, gamma flip, and source status](docs/screenshots/01-overview.png)

- **Main Price Chart:** Interactive candlestick chart powered by TradingView Lightweight Charts, showing historical and active price action alongside dynamic market overlays.
- **Structural Overlays:** Visual markers for Call Wall, Put Wall, and the Gamma Flip transition boundary relative to the active Spot price.
- **Key Levels Rail (Right):** Real-time monitoring of nearby institutional support and resistance anchors, with exact price readouts and status flags.
- **Flow Pulse Rail:** A live stream of recent option transactions showing option type, strike, total premium, and execution timestamp.
- **Metric Strip & Status:** Header bar displaying reference price, session type (`REGULAR`, `OVERNIGHT`, `CLOSED`), data freshness age, and engine synchronization state.

---

## 2. Market Map & Strike Concentration

Shows liquidity distribution and open interest concentration directly next to critical market structure levels.

![ES market map with open interest bars and key price levels](docs/screenshots/02-market-map.png)

- **Shared Scale OI Bars:** Direct horizontal comparison of Call Open Interest (cyan) vs. Put Open Interest (pink), normalized on a unified scale across all strikes surrounding Spot.
- **Key Level Anchors:** Structural levels highlighted directly on the strike ladder, so traders can see whether open interest is building at or behind major walls.
- **Compact Readouts:** Exact contract count metrics for every strike, enabling rapid quantitative assessment.

---

## 3. Strike × Expiration Exposure Heatmap

A multi-dimensional matrix showing where dealer gamma and contract liquidity are concentrated across calendar maturities.

![ES GEX exposure heatmap by strike and expiration](docs/screenshots/03-expiry-exposure.png)

- **Bi-Dimensional Matrix:** Cross-analyzes strike prices (Y-axis) against sequential expiration dates (X-axis).
- **Signed GEX & OI Metric Toggles:** Switch easily between signed dealer gamma exposure ($) and total contract open interest.
- **Color-Coded Liquidity Gradients:** Quickly highlights major dealer gamma clusters and expiration pin risks.
- **Accessible Data Table:** Includes an integrated numeric table below the heatmap for exact value verification.
---

## 4. Dealer Gamma Profile (GEX by Strike)

Detailed decomposition of market-maker gamma exposure across individual strike prices.

![ES dealer gamma exposure profile by strike](docs/screenshots/04-gex-profile.png)

- **Call & Put Gamma Bars:** Cyan bars represent positive call gamma (stabilizing/volatility-dampening dealer inventory), while pink bars represent negative put gamma (accelerating/volatility-expanding dealer inventory).
- **Net GEX Curve:** Gold line tracing the net gamma balance across strikes, pinpointing where hedging pressures invert.
- **Spot Price Context:** Vertical reference marker highlighting current spot relative to positive and negative gamma peaks.

---

## 5. Mirrored Open Interest Distribution

A symmetrical, bidirectional visualization designed for comparative positioning analysis.

![ES call and put open interest distribution](docs/screenshots/05-positioning.png)

- **Opposing Axis Layout:** Puts expand to the left while Calls expand to the right along a central strike axis.
- **Position Asymmetry:** Highlights imbalances between institutional downside hedging and upside call participation.
- **Strike Distance:** Quickly shows how deep out-of-the-money positioning sits relative to current trading ranges.

---

## 6. Conditional Scenarios & Price Level Map

An analytical framework connecting spot to observed structural levels and engine conditions without making ungrounded probabilistic forecasts.

![ES conditional scenario levels with triggers and invalidations](docs/screenshots/06-scenarios.png)

- **Horizontal Price Ladder:** Positions the current Spot price alongside key structural markers (Call Wall, Put Wall, Gamma Flip, Volatility Triggers).
- **Engine Scenarios:** Rule-based conditional pathways detailing the trigger level, anticipated market behavior (expansion, compression, pin), and invalidation boundaries.
- **Analytical Neutrality:** Focuses strictly on market-maker inventory positioning and mechanics rather than directional bias.

---

## 7. Implied Volatility Smile & Skew

Plots implied volatility across strikes to reveal institutional market sentiment and tail risk pricing.

![ES call and put implied volatility skew](docs/screenshots/07-volatility-smile.png)

- **Call vs. Put IV Curves:** Compares implied volatility curves for calls and puts to expose skew and smile curvature.
- **Downside Put Premium:** Visualizes the steepness of put skew for assessing downside hedging demand.
- **Moneyness Alignment:** Aligns strikes directly with Spot to evaluate At-The-Money (ATM) vs. Out-Of-The-Money (OTM) pricing.

---

## 8. Full-Width Intraday Liquidity Heatmap

An expansive high-resolution chart rendering the evolution of market liquidity and dealer exposure across time bars.

![Full-width ES intraday market heatmap](docs/screenshots/08-intraday-heatmap.png)

- **Full-Width Canvas:** Provides ample horizontal room to track strike-by-time shifts without compressed tiles.
- **Session Evolution:** Displays real-time changes in call/put walls as new contracts are traded throughout the trading day.
- **Spot Trajectory Overlay:** Overlays intraday price candles on the liquidity surface to monitor reactions at key levels.

---

## 9. Term Structure Heatmap Matrix

Long-term multi-expiration heatmap mapping dealer positioning across the entire options term structure.

![Expanded ES term structure heatmap](docs/screenshots/09-term-structure.png)

- **Comprehensive Expiration Horizons:** Inspects near-term (0DTE/Weekly) through multi-month and LEAPS expirations.
- **Sign Inversions:** Clearly indicates where gamma transitions from positive to negative across maturities.
- **Structural Walls:** Pinpoints multi-expiry anchor levels that exert gravitational pull on price over extended horizons.

---

## 10. Deep Options Chain Matrix

Comprehensive institutional tabular chain detailing contract positioning, Greeks, and algorithmic flags.

![SPY deep options chain matrix with strike, open interest, and net GEX](docs/screenshots/10-options-chain.png)

- **Full Strike Granularity:** Complete table with Strike, Call Open Interest, Call GEX ($), Put Open Interest, Put GEX ($), and Net GEX ($).
- **Analytical Market Flags:** Flags key strikes with algorithmic tags such as `HIGH IV`, `ATM`, `CALL WALL`, `VOLUME NODE`, and `LARGE GEX`.
- **Dynamic Color Highlights:** Visual color coding for positive vs. negative exposure values for rapid parsing.

---

## 11. Key Market Levels & Structural Status

Consolidated price anchor tracker combining GEX engine outputs with session profile references.

![ES key market levels with price anchors and status conditions](docs/screenshots/11-key-levels.png)

- **Price Map Anchors (Left):** Identifies major institutional thresholds including Call Wall, Put Wall, Gamma Flip, High Gamma, Low Gamma, and GEX Walls.
- **Level Status & Condition (Right):** Tracks the live relationship between Spot and each level (`ABOVE LEVEL`, `BELOW LEVEL`, `RECLAIMED`, `TESTING`) alongside the underlying engine source.

---

## 12. Second-Order Greeks: Vanna & Charm Exposure

Strike-by-strike breakdown of second-order derivative risk explaining how dealer delta hedges adapt to changes in volatility and time decay.

![ES second-order Greeks with Vanna and Charm exposure by strike](docs/screenshots/12-vanna-charm.png)

- **Vanna Exposure (Left Panel):** Measures dollar delta change per 1% implied volatility shift ($/IV pt) across strikes, highlighting where volatility spikes force dealer buying or selling.
- **Charm Exposure (Right Panel):** Measures dollar delta decay per calendar day ($/day) passed, indicating systematic overnight and weekend delta roll pressures.
- **Spot Highlight:** Visual indicator marking the strike closest to Spot to ground risk sensitivity in current market conditions.

---

## 13. Volatility Surface & Expiry Structure Suite

Four-quadrant quantitative suite providing multi-dimensional insights into volatility skew, term curves, and expiration positioning.

![SPY volatility surface with multi-expiry IV skew and term structure](docs/screenshots/13-volatility-surface.png)

- **IV Skew by Expiry (Top Left):** Multi-curve plot overlaying implied volatility smiles across distinct expiration dates with Spot reference.
- **ATM IV Term Structure (Top Right):** Curve tracing At-The-Money implied volatility across days to expiry, showing term structure slope (contango vs. backwardation).
- **Net GEX by Expiry (Bottom Left):** Bar chart of dollar gamma exposure per 1% spot move categorized by individual expiration dates.
- **Open Interest by Expiry (Bottom Right):** Breakdown of total Call vs. Put contract volume expiring on each upcoming maturity.

---

## 14. Expiration Profiles & Delta Exposure (DEX) Suite

Institutional risk modeling dashboard tracking hypothetical spot shifts, Greek sensitivities, and signed Delta Exposure.

![SPY expiration profile curves and DEX by strike suite](docs/screenshots/14-dex-profile.png)

- **Profile by Expiration (Top Left):** Net gamma curves under hypothetical spot price movements broken down by 0DTE, Weekly, Monthly, and All expiries.
- **Vanna & Charm Exposures (Top Right & Bottom Left):** Strike-level dollar sensitivities per volatility point and calendar day.
- **Delta Exposure by Strike - DEX (Bottom Right):** Measures market-maker net delta positioning across strikes, revealing where hedging flows reinforce directional market momentum.

---

## 15. Spot vs. Gamma Flip Dynamics & Unified Levels

Historical regime monitoring tracking spot price movement relative to the zero-gamma transition boundary.

![SPY spot tracking versus gamma flip line and unified levels](docs/screenshots/15-spot-gamma-flip.png)

- **Unified Level Map (Left):** Scatter plot organizing institutional levels and volume clusters around the current Spot axis.
- **Spot vs. Gamma Flip (Right):** Multi-timeframe historical tracking comparing actual asset price (white line) against the shifting Gamma Flip boundary (gold dashed line).
- **Regime Identification:** Visually identifies periods when the market enters positive gamma (volatility compression) versus negative gamma (volatility expansion).

---

## What You Can Explore

- **Overview:** Interactive price candles, current reference price, gamma flip, call/put walls, source freshness, and nearby levels in one unified view.
- **Market map:** Call and put open interest by strike alongside structural level anchors.
- **Options chain:** Deep contract positioning matrix with strike-level call/put open interest, call/put GEX, net GEX, and analytical flags.
- **Key levels:** Unified price map anchors, GEX engine levels, and level status tracking (reclaimed, above level, testing).
- **Heatmaps:** Signed exposure across strikes and expirations, with full-width intraday charts, numeric matrices, and accessible tables.
- **GEX and gamma:** Dealer gamma profile, exposure by expiry, and second-order Greeks.
- **Positioning:** Call/put open-interest distribution and positioning history where stored data is available.
- **Volatility & Greeks:** Implied-volatility skew, volatility surface by expiry, ATM term structure, and strike-level Vanna & Charm.
- **Expiration profiles & DEX:** Expiration curves across 0DTE, weekly, and monthly horizons with Delta Exposure (DEX) profiles.
- **Scenarios & flip dynamics:** Conditional triggers, invalidation references, and historical spot tracking against the dynamic gamma flip boundary.
- **Options flow:** Timestamped events and tape activity when configured; transparent reporting when flow events are not supplied.

---

## Data and Freshness

The available instruments and latency depend on how the application is run and which providers are configured:

| Run mode | Data behavior |
| --- | --- |
| **Public Vercel deployment** | SPX, NDX, SPY, and QQQ from delayed public CBOE option-chain data. No private broker credentials or persistent market-data process. |
| **Local Python engine** | Runs configured market-data adapters, scheduled ingestion, and local history. Provider coverage and freshness vary by instrument and credentials. |
| **Browser Tastytrade connection** | Provides a temporary dxLink futures quote/trade stream for supported products. It does not turn the options chain or options-flow tape into a real-time feed. |

The terminal distinguishes `LIVE`, `DELAYED`, `CLOSED`, `SNAPSHOT`, and stale data where the provider reports enough information. Historical candles and current quotes can have different timestamps; the source and age shown in the UI should be used when comparing them.

---

## Run Locally

### Requirements

- Python 3.11 or newer
- Node.js 22 or newer and npm
- Git

### Install

```bash
git clone https://github.com/Juanchoszs/Gamma-.git
cd Gamma-

python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt

cd frontend
npm ci
cd ..
```

On Windows, activate the virtual environment with:

```powershell
.venv\Scripts\Activate.ps1
```

### Start the Development Servers

1. Run the Python API in one terminal (Port `8081` matches the Vite development proxy):

```bash
PORT=8081 python run.py
```

2. Run the React terminal in a second terminal:

```bash
cd frontend
npm run dev
```

Open [http://127.0.0.1:5173/terminal/?symbol=SPY&bucket=ALL](http://127.0.0.1:5173/terminal/?symbol=SPY&bucket=ALL). Vite automatically proxies `/api` requests to the Python service on port `8081`.

### Build for Production

For a local production build of the React client:

```bash
cd frontend
npm run build
```

---

## Rebuild Screenshots

To re-capture the 15 screenshot product gallery after making UI changes:

1. Keep the Python API running on port `8081`.
2. Start Vite on port `5174`:
   ```bash
   cd frontend
   npm run dev -- --port 5174
   ```
3. Run the automated screenshot capture script:
   ```bash
   cd frontend
   npm run capture:readme
   ```

The capture script utilizes Playwright to navigate through all product routes with a 1440 × 1000 viewport and outputs high-resolution images to `docs/screenshots/`.

---

## Useful Links

The selected symbol, expiration bucket, language, and supported filters are persisted directly in the URL:

- **Overview:** `/terminal/?symbol=SPY&bucket=ALL`
- **Market map:** `/terminal/map?symbol=SPY&bucket=ALL`
- **Key levels:** `/terminal/levels?symbol=SPY&bucket=ALL`
- **Options chain:** `/terminal/chain?symbol=SPY&bucket=ALL`
- **Heatmaps:** `/terminal/heat?symbol=SPY&bucket=ALL`
- **GEX and gamma:** `/terminal/profile?symbol=SPY&bucket=ALL`
- **Positioning:** `/terminal/positioning?symbol=SPY&bucket=ALL`
- **Scenarios:** `/terminal/scenarios?symbol=SPY&bucket=ALL`
- **Options flow:** `/terminal/flow?symbol=SPY&bucket=ALL`
- **Volatility & Greeks:** `/terminal/volatility?symbol=SPY&bucket=ALL`

---

## Tests

Run the Python regression suite:

```bash
python -m pytest tests -q
```

Run React unit tests:

```bash
cd frontend
npm test
```

Run end-to-end browser tests:

```bash
cd frontend
npm run test:e2e
```

---

## Project Layout

```text
api/                     Vercel serverless entry point
gex/
  adapters/               Market data, external services, persistence
  analytics/              Analytics services and ports
  application/            Market intelligence, flow, reports, backtests
  domain/                 GEX, options, market and analytics models
  infrastructure/         Configuration, sessions, scheduling and state
  presentation/            Dash dashboard, React API, localization, Vercel
frontend/
  src/                    React terminal, charts, hooks and API clients
  e2e/                    Playwright browser workflows
  scripts/                Screenshot generation and utility automation
data/                     Local market snapshots, history and price data
docs/                     Deployment notes and product screenshots
tests/                    Python regression and boundary tests
```

---

## Disclaimer

This project is for market-structure research and educational purposes only. It is not investment advice, a trading signal, or an automated execution system. Options and futures involve substantial financial risk. Verify provider freshness, licensing, and calculations independently before making financial decisions.

---

## Acknowledgements

This repository builds upon the foundational GEX Dashboard work by [Darthreign](https://github.com/Darthreign), with substantial ongoing architectural and product development in this project.


---

**📡 free trading signals — daily picks** → https://194-242-56-10.sslip.io/m/gh
